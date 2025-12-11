<template>
  <div class="container">
    <div class="app-container">
      <!-- 简单一点就是直接给方法传一个参数，这个参数可以根据接口的定义来执行不同功能addPermissionList(row) 自己传参数进去再自己判断就行了 -->
      <el-button class="btn-add" size="mini" type="primary" @click="addPermission(0,1)">添加权限</el-button>
      <el-table :data="list" row-key="id" default-expand-all>
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="code" label="标识" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作">
          <template v-slot="{ row }">
            <!-- 主要是获取row中的 id type -->
            <el-button v-if="row.type === 1" type="text" size="mini" @click="addPermission(row.id,2)">添加</el-button>
            <el-button type="text" size="mini" @click="editPermissionList(row.id)">编辑</el-button>
            <el-button type="text" size="mini" @click="delPermission(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 点击编辑按钮出现编辑权限弹层 -->
      <el-dialog :title="`${showTitle}权限点`" :visible="showDialog" @close="close">
        <el-form ref="roleForm" label-width="120px" :model="editForm" :rules="rules">
          <el-form-item label="权限名称" prop="name">
            <el-input v-model="editForm.name" size="middle" />
          </el-form-item>
          <el-form-item label="权限标识" prop="code">
            <el-input v-model="editForm.code" size="middle" />
          </el-form-item>
          <el-form-item label="权限描述">
            <el-input v-model="editForm.description" size="middle" />
          </el-form-item>
          <el-form-item label="开启">
            <!-- :active-value 0关闭 1开启 -->
            <el-switch v-model="editForm.enVisible" :active-value="1" :inactive-value="0" />
          </el-form-item>
        </el-form>
        <!-- 按钮 -->
        <el-row type="flex" justify="center">
          <el-button type="primary" size="mini" @click="btnOK">确认</el-button>
          <el-button size="mini" @click="close">取消</el-button>
        </el-row>
      </el-dialog>
    </div>
  </div>
</template>
<script>
import { getPermissionList, addPermission, editPermissionList, getPermissionDetail, delPermission } from '@/api/permission'
import { transListToTreeData } from '@/utils'

export default {
  name: 'Permission',
  data() {
    return {
      editForm: {
        name: '', // 权限点名字
        code: '', // 权限点标识
        description: '', // 权限点描述
        type: '', // 权限点类型
        pid: '', // 权限点父级id
        enVisible: '' // 权限点开启状态
      },
      rules: {
        name: [{ required: true, message: '权限名称不能为空', trigger: 'blur' }],
        code: [{ required: true, message: '权限标识不能为空', trigger: 'blur' }]
      },
      list: [],
      showDialog: false,
      isAdd: false
    }
  },
  computed: {
    showTitle() {
      return this.editForm.id ? '编辑' : '新增'
    }
  },
  created() {
    this.getPermissionList()
  },
  methods: {
    async getPermissionList() {
      this.list = transListToTreeData(await getPermissionList(), 0) // 将列表数据转化成树形结构
    },
    // 添加权限
    addPermission(id, type) {
      this.showDialog = true
      this.editForm.pid = id
      this.editForm.type = type
      this.isAdd = true
    },
    // 编辑权限
    async editPermissionList(id) {
      this.showDialog = true
      this.isAdd = false // 编辑模式
      // 数据回显到表单
      this.editForm = await getPermissionDetail(id)
    },
    // 删除权限
    delPermission(id) {
      this.$confirm('确认要删除该数据吗？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        await delPermission(id)
        this.$message.success('权限删除成功')
        // 删除成功 更新数据
        this.getPermissionList()
      })
    },
    // 点击确认 提交并更新数据
    btnOK() {
      this.$refs.roleForm.validate(async isOK => {
        if (isOK) {
          let msg = '新增'
          if (this.isAdd) {
            // 添加模式
            // 点按击钮添加权限(此时的父级id永远是0  pid: 0  type: 1)
            // 在已有的权限下新增子权限(父级id就是currentNodeId pid: this.currentNodeId  type: 2)
            await addPermission(this.editForm)
          } else {
            // 编辑模式
            msg = '更新'
            await editPermissionList(this.editForm)
          }
          this.$message.success(`${msg}成功`)
          // 更新数据成功后重新让数据回显
          this.getPermissionList()
          this.close()
        }
      })
    },
    close() {
      // 点击关闭按钮 清空表单内容
      // 可以初始化表单数据  做了resetFields完不成的工作  解决了标题显示问题
      this.editForm = {
        name: '', // 权限点名字
        code: '', // 权限点标识
        description: '', // 权限点描述
        type: null, // 权限点类型
        pid: null, // 权限点父级id
        enVisible: '' // 权限点开启状态
      }
      // 重置表单 但resetFields只能重置在模板中绑定的数据
      this.$refs.roleForm.resetFields()
      // 关闭弹层
      this.showDialog = false
    }
  }
}
</script>

<style>
  .btn-add {
    margin: 10px;
  }
</style>
