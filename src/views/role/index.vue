<template>
  <div class="container">
    <div class="app-container">
      <!-- 角色管理内容 -->
      <div class="role-oprate">
        <el-button size="mini" type="primary" @click="showDialog = true">添加角色</el-button>
      </div>
      <!-- table组件 -->
      <!-- 表格（table）用 :data，表单（form）用 :model -->
      <el-table :data="list">
        <!-- 列 -->
        <el-table-column prop="name" label="角色" align="center" width="200">
          <template v-slot="{ row }">
            <!-- 条件判断 展示的是修改表单还是原数据 -->
            <el-input v-if="row.isEdit" v-model="row.editRow.name" size="mini" />
            <span v-else>{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="state" label="启用" align="center" width="200">
          <!-- 自定义列结构 -->
          <!-- 作用域插槽 可以获取到 row, column, $index 和 store（table 内部的状态管理）的数据,参考element-ui的table文档 -->
          <!-- row拿到的是当前行的数据 -->
          <template v-slot="{ row }">
            <!-- 条件判断 展示的是修改表单还是原数据 -->
            <!-- 这里需要设置开关值 :active-value开启为1 :inactive-value关闭为0 -->
            <el-switch v-if="row.isEdit" v-model="row.editRow.state" :active-value="1" :inactive-value="0" size="mini" />
            <span v-else>{{ row.state === 1 ? '已启用' : row.state === 0 ? '未启用' : '无' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" align="center">
          <template v-slot="{ row }">
            <!-- 条件判断 展示的是修改表单还是原数据 -->
            <el-input v-if="row.isEdit" v-model="row.editRow.description" size="mini" type="textarea" />
            <span v-else>{{ row.description }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center">
          <!-- 操作按钮 -->
          <template v-slot="{ row }">
            <!-- 编辑状态 -->
            <template v-if="row.isEdit">
              <el-button type="primary" size="mini" @click="btnEditOK(row)">确认</el-button>
              <el-button size="mini" @click="row.isEdit=false">取消</el-button>
            </template>
            <!-- 非编辑状态 -->
            <template v-else>
              <el-button type="text" size="mini" @click="btnPermission(row.id)">分配权限</el-button>
              <el-button type="text" size="mini" @click="btnEditRow(row)">编辑</el-button>
              <el-popconfirm title="你确认要删除吗？" @onConfirm="confirmDel(row.id)">
                <el-button slot="reference" style="margin-left: 10px;" type="text" size="mini">删除</el-button>
              </el-popconfirm>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页组件 -->
      <el-row type="flex" style="height: 60px" align="middle" justify="end">
        <el-pagination
          :page-size="pageParams.pagesize"
          :current-page="pageParams.page"
          :total="pageParams.total"
          layout="prev, pager, next"
          @current-change="changePage"
        />
      </el-row>
    </div>
    <!-- 放置弹层 -->
    <el-dialog title="新增角色" width="500px" :visible.sync="showDialog" @close="btnCancel">
      <!-- 表单内容 -->
      <el-form ref="roleForm" label-width="120px" :model="roleForm" :rules="rules">
        <el-form-item prop="name" label="角色名称">
          <el-input v-model="roleForm.name" style="width: 300px;" size="mini" />
        </el-form-item>
        <el-form-item prop="state" label="启用">
          <!-- 如果不需要校验，就不用绑prop属性 但在this.$refs.roleForm.resetFields()重置表单数据时未能将state状态恢复为初始值，因此现在需要添加prop属性 -->
          <!-- 查看element-ui文档，:active-value的用法 :active-value开启为1 :inactive-value关闭为0 -->
          <el-switch v-model="roleForm.state" :active-value="1" :inactive-value="0" size="mini" />
        </el-form-item>
        <el-form-item prop="description" label="角色描述">
          <el-input v-model="roleForm.description" type="textarea" :rows="3" style="width: 300px;" size="mini" />
        </el-form-item>
        <!-- 按钮 -->
        <el-row type="flex" justify="center">
          <el-button type="primary" size="mini" @click="btnOK">确认</el-button>
          <el-button size="mini" @click="btnCancel">取消</el-button>
        </el-row>
      </el-form>
    </el-dialog>
    <!-- 分配权限弹层树形结构 -->
    <el-dialog title="分配权限" :visible="showPermissionDialog" @close="btnClose">
      <el-tree
        ref="permTree"
        check-strictly
        :data="permissionData"
        show-checkbox
        default-expand-all
        :props="{ label: 'name' }"
        :default-checked-keys="permIds"
        node-key="id"
      />
      <el-row slot="footer" type="flex" justify="center">
        <el-col style="text-align: center">
          <el-button size="mini" type="primary" @click="btnPermissionOK">确定</el-button>
          <el-button size="mini" @click="btnClose">取消</el-button>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
import { getRoleList, addRole, updateRole, delRole, getRoleDetail, assignPrem } from '@/api/role'
import { getPermissionList } from '@/api/permission'
import { transListToTreeData } from '@/utils'
export default {
  name: 'Role',
  data() {
    return {
      showDialog: false, // 控制弹层
      list: [], // 用于接收后端请求过来的数据
      // 将分页信息放置到一个对象中,起名是为了迎合后端接口的传参属性名,优先看后端接口的属性名再看element-ui文档的属性名
      pageParams: {
        page: 1, // 第几页
        pagesize: 5, // 每页几条信息
        total: 0 // 总条数
      },
      roleForm: {
        name: '',
        description: '',
        state: 0 // 默认为未启用状态0
      },
      // 定制规则校验添加角色表单
      rules: {
        name: [{ required: true, message: '角色名称不能为空', trigger: 'blur' }],
        description: [{ required: true, message: '角色描述不能为空', trigger: 'blur' }]
      },
      showPermissionDialog: false, // 控制分配权限弹出层
      permissionData: [], // 用于接收权限树的数据
      currentRoleId: null, // 获取到当前点击的id 便于分配权限以及修改
      permIds: [] // 获取到的权限点数组
    }
  },
  created() {
    this.getRoleList()
  },
  methods: {
    async getRoleList() {
      const { rows, total } = await getRoleList(this.pageParams)
      this.list = rows // 赋值数据
      this.pageParams.total = total
      // 针对每一行数据添加一个供编辑操作的标记
      this.list.forEach(item => {
        // item.isEdit = false 此方法行不通，丢失了响应式
        this.$set(item, 'isEdit', false) // 添加一个属性 初始值为false
        this.$set(item, 'editRow', { name: item.name, description: item.description, state: item.state }) // 用于缓存数据，展示在编辑状态下的表单中
      })
    },
    // 切换页码
    changePage(newPage) {
      this.pageParams.page = newPage // 赋值更改当前页码并重新请求数据
      this.getRoleList()
    },
    btnOK() {
      this.$refs.roleForm.validate(async isOK => {
        if (isOK) {
          await addRole(this.roleForm)
          this.$message.success('角色添加成功')
          this.getRoleList()
          this.btnCancel()
        }
      })
    },
    btnCancel() {
      this.$refs.roleForm.resetFields() // 重置表单数据
      this.showDialog = false // 关闭弹层
    },
    // 点击编辑修改数据
    btnEditRow(row) {
      row.isEdit = true // 改变行的编辑状态
      // 更新缓存数据, 解决在退出编辑在进入后的显示问题
      row.editRow.name = row.name
      row.editRow.state = row.state
      row.editRow.description = row.description
    },
    // 编辑是确定修改按钮
    async btnEditOK(row) {
      if (row.editRow.name && row.editRow.description) {
        // 非空判断  进行下一步操作
        await updateRole({ ...row.editRow, id: row.id })
        this.$message.success('角色更新成功')
        // 更新显示数据并退出编辑状态
        // Object.assign()是为了规避eslint的校验误判 这里执行row.name = row.editRow.name操作时会发生eslint的校验误判
        // Object.assign() 是 JavaScript 原生方法，核心作用是合并对象（浅拷贝），常用来处理响应式数据的更新、对象拷贝、默认配置合并
        // 用法 Object.assign(target, ...sources)
        Object.assign(row, { ...row.editRow, isEdit: false })
      } else {
        this.$message.warning('角色和描述不能为空')
      }
    },
    // 点击删除按钮 删除角色
    async confirmDel(id) {
      await delRole(id)
      this.$message.success('删除角色成功')
      // 如果是删除该页码的最后一个并且该角色不是全部角色里的最后一个时，则跳转至前一页并更新数据
      if (this.list.length === 1 && this.pageParams.total !== 1) this.pageParams.page--
      this.getRoleList()
    },
    // 分配权限
    async btnPermission(id) {
      this.permissionData = transListToTreeData(await getPermissionList(), 0)
      this.currentRoleId = id
      const { permIds } = await getRoleDetail(id)
      this.permIds = permIds // 这里的permIds没有与树形结构组件双向绑定数据
      this.showPermissionDialog = true
    },
    // 关闭分配权限弹层
    btnClose() {
      // 需要清空permIds里的数据，解决树形结构里的数据不清除的问题
      this.permIds = []
      this.showPermissionDialog = false
    },
    // 点击确认按钮 提交分配角色权限数据
    async btnPermissionOK() {
      // 这里的permIds没有与树形结构组件双向绑定数据 需要通过refs获取到树形结构的实例对象，调用其方法获取到复选框的值
      await assignPrem({ id: this.currentRoleId, permIds: this.$refs.permTree.getCheckedKeys() })
      this.$message.success('角色分配权限成功')
      this.btnClose()
    }
  }
}
</script>

<style scoped>
.role-oprate {
  padding: 10px;
}
</style>
