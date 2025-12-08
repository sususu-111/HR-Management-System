<template>
  <el-cascader
    size="mini"
    :options="treeData"
    :props="props"
    separator="-"
    value="value"
    @change="changeValue"
  />
</template>

<script>
import { getDepartment } from '@/api/department'
import { transListToTreeData } from '@/utils'

export default {
  props: {
    value: {
      type: Number, // 存储的是部门id
      default: null
    }
  },
  data() {
    return {
      treeData: [], // 赋值给 级联组件的options
      props: {
        value: 'id', // 要存储的字段
        label: 'name' // 要展示的字段
      }
    }
  },
  created() {
    this.getDepartment()
  },
  methods: {
    async getDepartment() {
      this.treeData = transListToTreeData(await getDepartment(), 0) // 将组织架构的数据 转化树形赋值给treeData
    },
    changeValue(list) {
      // 如果选中内容（或有值时）
      if (list.length > 0) {
        this.$emit('input', list[list.length - 1]) // 将最后一位的id取出来 传给父组件修改
      } else {
        this.$emit('input', null) // 没有值传 空 出去
      }
    }
  }
}
</script>
