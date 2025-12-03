<template>
  <div class="container">
    <div class="app-container">
      <!-- 角色管理内容 -->
      <div class="role-oprate">
        <el-button size="mini" type="primary">添加角色</el-button>
      </div>
      <!-- 放置table组件 -->
      <el-table>
        <!-- 放置列 -->
        <el-table-column label="角色" align="center" width="200" />
        <el-table-column label="启用" align="center" width="200" />
        <el-table-column label="描述" align="center" />
        <el-table-column label="操作" align="center" />
      </el-table>
      <!-- 放置分页组件 -->
      <el-row type="flex" style="height: 60px" align="middle" justify="end" >
        <el-pagination layout="prev, pager, next" />
      </el-row>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Role'
}
</script>

<style scoped>
.role-oprate {
  padding: 10px;
}
</style>
