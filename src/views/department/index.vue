<template>
  <div class="container">
    <div class="app-container">
      <!-- 展示树形结构,参考element-ui的tree树形控件 -->
      <!-- data：绑定数据  props：设置属性（此props非通讯用到的props） -->
      <el-tree :expand-on-click-node="false" :data="depts" :props="defaultProps" default-expand-all>
        <!-- 节点结构 -->
        <!-- v-slot="{ node, data }" 只能作用在template里面  作用域插槽 -->
        <template v-slot="{ data }"> <!-- 将data数据解构，下列作用域的data指向的是depts -->
          <el-row style="width:100%;height:40px" type="flex" justify="space-between" align="middle">
            <el-col>{{ data.name }}</el-col>
            <el-col :span="4">
              <span class="tree-manager">{{ data.managerName }}</span>
              <!-- $event 实参 表示类型  这里的operateDept与operateDept($even)等价 -->
              <el-dropdown :show-timeout="25" :hide-timeout="50" @command="operateDept($event, data.id)">
                <!-- 显示区域内容 -->
                <span class="el-dropdown-link">
                  操作<i class="el-icon-arrow-down el-icon--right" />
                </span>
                <!-- 下拉菜单选项 -->
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item command="add">添加子部门</el-dropdown-item>
                  <el-dropdown-item command="edit">编辑部门</el-dropdown-item>
                  <el-dropdown-item command="del">删除</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </el-col>
          </el-row>
        </template>
      </el-tree>
    </div>
    <!-- 放置弹层 -->
    <!-- sync 可以接收子组件传过来的事件和值 -->
    <!-- #regin 解释
          .sync 是 Vue 中简化 “多属性双向绑定” 的高效语法糖，
          核心是：
          父组件：:xxx.sync="父组件数据"；
          子组件：$emit('update:xxx', 新值)
    #endregin -->
    <!-- @updateDeparment="getDepartment" 子组件通知父组件更新，父组件通过已经封装好的函数直接调用即可更新数据 -->
    <!-- ref 可以获取dom实例对象 ref也可以获取自定义组件的实例对象 -->
    <add-dept ref="addDept" :current-node-id="currentNodeId" :show-dialog.sync="showDialog" @updateDeparment="getDepartment" />
  </div>
</template>

<script>
import { getDepartment, delDepartment } from '@/api/department'
import { transListToTreeData } from '@/utils'
import AddDept from './components/add-dept'

export default {
  name: 'Department',
  components: { AddDept },
  data() {
    return {
      currentNodeId: null, // 记录并存储@command="operateDept($even, data.id)获取到当前节点id
      depts: [], // 数据属性
      defaultProps: {
        label: 'name', // 要显示的字段的名字
        children: 'children' // 读取子节点的字段名
      },
      showDialog: false // 控制弹层的显示隐藏
    }
  },
  created() {
    this.getDepartment() // 调用获取数据接口
  },
  methods: {
    // 不直接调用接口是为了后期进行增删改查操作，这些操作过后还是要进行页面的渲染
    async getDepartment() {
      const result = await getDepartment() // 获取数据
      this.depts = transListToTreeData(result, 0)
    },
    // 操作部门方法
    operateDept(type, id) {
      // 添加子部门
      if (type === 'add') {
        this.showDialog = true // 显示弹层
        this.currentNodeId = id
      } else if (type === 'edit') {
        // 编辑部门
        this.showDialog = true // 显示弹层
        this.currentNodeId = id // 记录id 用它获取数据
        // 1.要在子组件获取数据
        // 2.父组件调用子组件的方法来获取数据
        // 3.props更新为异步操作，而调用子组件方法为同步操作，需要用到nextTick来解决同异步操作问题
        this.$nextTick(() => {
          this.$refs.addDept.getDepartmentDetail() // this.$refs.addDept相当于获取了子组件这个实例对象
        })
      } else {
        // 删除部门
        this.$confirm('确认要删除该部门吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async() => {
          await delDepartment(id)
          // 提示消息
          this.$message.success('部门删除成功')
          // 删除后重新拉取数据更新页面
          this.getDepartment()
        })
      }
    }
  }
}
</script>

<style scoped>
.app-container {
  padding: 30px 140px;
  font-size: 14px;
}

.tree-manager {
  width: 50px;
  display: inline-block;
  margin-right: 35px;
}
</style>
