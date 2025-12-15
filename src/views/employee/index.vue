<template>
  <div class="container">
    <div class="app-container">
      <div class="left">
        <el-input
          v-model="queryParams.keyword"
          style="margin-bottom:10px"
          type="text"
          prefix-icon="el-icon-search"
          size="small"
          placeholder="输入员工姓名全员搜索"
          @input="changeValue"
        />
        <!-- 树形组件 -->
        <!-- 查看element-ui文档的tree组件来分析组件里的属性和方法 -->
        <el-tree
          ref="deptTree"
          :data="depts"
          :props="defaultProps"
          default-expand-all
          highlight-current
          node-key="id"
          :expand-on-click-node="false"
          @current-change="selectNode"
        />
      </div>
      <div class="right">
        <el-row class="opeate-tools" type="flex" justify="end">
          <el-button v-permission="'addemployee'" size="mini" type="primary" @click="$router.push('/employee/detail')">添加员工</el-button>
          <el-button size="mini" @click="showExcelDialog = true">excel导入</el-button>
          <el-button size="mini" @click="exportEmployee">excel导出</el-button>
        </el-row>
        <!-- 表格组件 -->
        <el-table :data="list">
          <el-table-column prop="staffPhoto" align="center" label="头像">
            <template v-slot="{ row }">
              <el-avatar v-if="row.staffPhoto" :src="row.staffPhoto" :size="30" />
              <span v-else class="username">{{ row.username.charAt(0) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="username" label="姓名" />
          <el-table-column prop="mobile" label="手机号" sortable />
          <el-table-column prop="id" label="工号" sortable />
          <el-table-column prop="formOfEmployment" label="聘用形式">
            <template v-slot="{ row }">
              <span v-if="row.formOfEmployment === 1">正式</span>
              <span v-else-if="row.formOfEmployment === 2">非正式</span>
              <span v-else>无</span>
            </template>
          </el-table-column>
          <el-table-column prop="departmentName" label="部门" />
          <el-table-column prop="timeOfEntry" label="入职时间" sortable />
          <el-table-column label="操作" align="center" width="280px">
            <template v-slot="{ row }">
              <el-button type="text" size="mini" @click="$router.push(`/employee/detail/${row.id}`)">查看</el-button>
              <el-button type="text" size="mini" @click="btnRole(row.id)">角色</el-button>
              <el-popconfirm title="你确认要删除吗？" @onConfirm="confirmDel(row.id)">
                <el-button slot="reference" style="margin-left: 10px;" type="text" size="mini">删除</el-button>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <el-row type="flex" justify="end" align="middle" style="height: 60px;">
          <el-pagination
            layout="total, prev, pager, next"
            :total="total"
            :current-page="queryParams.page"
            :page-size="queryParams.pagesize"
            @current-change="changePage"
          />
        </el-row>
      </div>
    </div>
    <!-- 放入 导入员工表格 组件 -->
    <!-- <import-excel :show-excel-dialog.sync="showExcelDialog" /> 这行这样子用组件名也可以-->
    <ImportExcel :show-excel-dialog.sync="showExcelDialog" @uploadSuccess="getEmployeeList" />
    <!-- 分配角色弹框 -->
    <el-dialog :visible.sync="showRoleDialog" title="分配角色">
      <!-- 复选框 -->
      <el-checkbox-group v-model="roleIds">
        <el-checkbox v-for="item in roleList" :key="item.id" :label="item.id">{{ item.name }}</el-checkbox>
      </el-checkbox-group>
      <el-row slot="footer" type="flex" justify="center">
        <el-col style="text-align: center">
          <el-button size="mini" type="primary" @click="btnRoleOK">确定</el-button>
          <el-button size="mini" @click="showRoleDialog = false">取消</el-button>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
import { getDepartment } from '@/api/department'
import { transListToTreeData } from '@/utils'
import { getEmployeeList, exportEmployee, delEmployee, getEnableRoleList, getEmployeeDetail, assignRole } from '@/api/employee'
import FileSaver from 'file-saver'
import ImportExcel from './components/import-excel'

export default {
  name: 'Employee',
  components: { ImportExcel },
  data() {
    return {
      depts: [], // 接收组织架构数据
      defaultProps: {
        label: 'name',
        children: 'children'
      },
      total: 0, // 记录查询的员工总数
      // 存储查询参数 并为后续获取树节点员工列表信息提供接收容器
      queryParams: {
        departmentId: null,
        pagesize: 10,
        page: 1, // 当前页码
        keyword: ''
      },
      list: [], // 存储员工列表数据
      showExcelDialog: false, // 控制excel弹层的显示与隐藏
      showRoleDialog: false, // 控制角色分配的弹出框
      roleList: [], // 存放获取到的已启用的角色列表数据
      roleIds: [], // 用于复选框数据的双向绑定
      currentUserId: null // 用来记录当前点击的用户id
    }
  },
  async created() {
    this.getDepartment()
    this.roleList = await getEnableRoleList() // 不需要每次点击角色按钮都要获取一次，因为角色列表变化不大 所以放在created中获取一次即可
  },
  methods: {
    // 通过调用接口实现渲染树形结构  操作选中并记录节点
    async getDepartment() {
      // 递归实现列表转化成树形结构  与department转化树形结构同理可以参考对照
      this.depts = transListToTreeData(await getDepartment(), 0)
      this.queryParams.departmentId = this.depts[0].id
      // 设置选中节点
      // 树组件的渲染是异步操作，需要用到nextTick
      this.$nextTick(() => {
        this.$refs.deptTree.setCurrentKey(this.queryParams.departmentId)
      })
      // 获取id后调用获取员工列表方法
      this.getEmployeeList()
    },
    // 获取树节点的id 供组件高亮 切换部门时重新获取并渲染列表getEmplyeeList
    selectNode(node) {
      this.queryParams.departmentId = node.id // 获取了树节点的id
      this.queryParams.page = 1 // 重新设置到第一页
      this.getEmployeeList() // 在获取到了树节点id后重新调用接口获取参数
    },
    // 封装获取员工列表方法
    async getEmployeeList() {
      const { rows, total } = await getEmployeeList(this.queryParams)
      this.list = rows
      this.total = total
    },
    // 切换页码
    changePage(newPage) {
      this.queryParams.page = newPage // 赋值新页码
      this.getEmployeeList()
    },
    // 输入框的值改变时触发
    changeValue() {
      // 防抖处理 用简单的定时器处理
      // 给this的实例上赋值一个timer属性，这个属性不参与响应式只要求用于防抖定时器上
      clearTimeout(this.timer) // 清理上一次的定时器，如果上一次没有则不会清理
      this.timer = setTimeout(() => {
        this.queryParams.page = 1
        this.getEmployeeList()
      }, 350)
    },
    // 导出员工的excel表格
    async exportEmployee() {
      const result = await exportEmployee()
      // 使用一个npm包 file-saver 直接将blob文件下载到本地
      // 调用FileSaver.saveAs(blob对象, 文件名称)
      FileSaver.saveAs(result, '员工信息表.xlsx') // 下载文件
    },
    // 删除员工 和删除角色数据的逻辑大体一致
    async confirmDel(id) {
      await delEmployee(id)
      if (this.list.length === 1 && this.queryParams.page !== 1) this.queryParams.page--
      this.getEmployeeList()
      this.$message.success('删除员工成功')
    },
    // 分配角色
    async btnRole(id) {
      // this.roleList = await getEnableRoleList()  可以在created中设置 避免了加载过慢
      // 记录获取到的id 因为后面确定取消要存取给对应用户
      this.currentUserId = id
      const { roleIds } = await getEmployeeDetail(id)
      this.roleIds = roleIds
      this.showRoleDialog = true // 放在最后才显示弹层 避免出现数据还没获取或切换就显示了 用户体验会好一点
    },
    // 确定分配角色按钮
    async btnRoleOK() {
      await assignRole({ id: this.currentUserId, roleIds: this.roleIds })
      this.$message.success('分配角色成功')
      this.showRoleDialog = false
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  background: #fff;
  display: flex;
  .left {
    width: 280px;
    padding: 20px;
    border-right: 1px solid #eaeef4;
  }
  .right {
    flex: 1;
    padding: 20px;
    .opeate-tools {
      margin:10px ;
    }
    .username {
      height: 30px;
      width: 30px;
      line-height: 30px;
      text-align: center;
      border-radius: 50%;
      color: #fff;
      background: #04C9BE;
      font-size: 12px;
      display:inline-block;
    }
  }
}
</style>
