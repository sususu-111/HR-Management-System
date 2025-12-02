<template>
  <div class="container">
    <div class="app-container">
      <!-- 展示树形结构,参考element-ui的tree树形控件 -->
      <!-- data：绑定数据  props：设置属性（此props非通讯用到的props） -->
      <el-tree :data="depts" :props="defaultProps" default-expand-all>
        <!-- 节点结构 -->
        <!-- v-slot="{ node, data }" 只能作用在template里面  作用域插槽 -->
        <template v-slot="{ data }"> <!-- 将data数据解构，下列作用域的data指向的是depts -->
          <el-row style="width:100%;height:40px" type="flex" justify="space-between" align="middle">
            <el-col>{{ data.name }}</el-col>
            <el-col :span="4">
              <span class="tree-manager">{{ data.managerMan }}</span>
              <el-dropdown>
                <!-- 显示区域内容 -->
                <span class="el-dropdown-link">
                  操作<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <!-- 下拉菜单选项 -->
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item>添加子部门</el-dropdown-item>
                  <el-dropdown-item>编辑部门</el-dropdown-item>
                  <el-dropdown-item>删除</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </el-col>
          </el-row>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Department',
  data() {
    return {
      depts: [
        { name: '传智教育', managerMan: '管理员', children: [{ name: '总裁办', managerMan: '张三' }, { name: '行政部', managerMan: '李四' }, { name: '人事部', managerMan: '王五' }] }
      ], // 数据属性
      defaultProps: {
        label: 'name', // 要显示的字段的名字
        children: 'children' // 读取子节点的字段名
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
  margin: 10px;
}
</style>
