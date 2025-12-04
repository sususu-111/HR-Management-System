<template>
  <el-dialog :title="showTitle" :visible="showDialog" @close="close">
    <!-- 放置弹层内容 -->
    <el-form ref="addDept" label-width="120px" :model="formData" :rules="rules">
      <el-form-item prop="name" label="部门名称">
        <el-input v-model="formData.name" placeholder="2-10个字符" style="width: 80%" size="mini" />
      </el-form-item>
      <el-form-item prop="code" label="部门编码">
        <el-input v-model="formData.code" placeholder="2-10个字符" style="width: 80%" size="mini" />
      </el-form-item>
      <el-form-item prop="managerId" label="部门负责人">
        <el-select v-model="formData.managerId" placeholder="请选择负责人" style="width: 80%" size="mini">
          <!-- 下拉选项 循环获取到负责人数据（managerList）-->
          <!-- lable 表示显示的字段 value表示存储的字段 -->
          <el-option v-for="item in managerList" :key="item.id" :label="item.username" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item prop="introduce" label="部门介绍">
        <el-input v-model="formData.introduce" placeholder="1-100个字符" type="textarea" :rows="4" style="width: 80%" size="mini" />
      </el-form-item>
      <el-form-item>
        <!-- 按钮 -->
        <el-row type="flex" justify="center">
          <el-col :span="12">
            <el-button type="primary" size="mini" @click="btnOK">确认</el-button>
            <el-button size="mini" @click="close">取消</el-button>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
import { getDepartment, getManagerList, addDepartment, getDepartmentDetail, updateDepartment } from '@/api/department'

export default {
  props: {
    showDialog: {
      type: Boolean,
      default: false
    },
    currentNodeId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      managerList: [], // 存储负责人列表
      formData: {
        code: '', // 部门编码
        introduce: '', // 部门介绍
        managerId: '', // 部门负责人名字
        name: '', // 部门名称
        pid: '' // 部门父级部门id
      },
      // 定义规则
      rules: {
        // 部门编码
        code: [
          { required: true, message: '部门编码不能为空', trigger: 'blur' },
          { min: 2, max: 10, message: '部门编码应为2-10个字符', trigger: 'blur' },
          { trigger: 'blur',
          // 自定义校验 判断编码是否重复
            validator: async(rule, value, callback) => {
              // value 为输入的编码code
              let result = await getDepartment()
              // 判断是否为编辑模式  当formData.id存在时就是编辑模式，添加模式下没有formData.id,这里的id是通过点击操作选项获取到的
              if (this.formData.id) {
                // 编辑模式下将本身数据排除在外，规避规则校验，否则有不合理的地方且不能修改部门信息
                result = result.filter(item => item.id !== this.formData.id)
              }
              // result数组中是否存在 value值
              if (result.some(item => item.code === value)) {
                callback(new Error('部门中已存在相同编码，请重试'))
              } else {
                callback()
              }
            }
          }
        ],
        // 部门介绍
        introduce: [
          { required: true, message: '部门介绍不能为空', trigger: 'blur' },
          { min: 1, max: 100, message: '部门介绍应为1-100个字符', trigger: 'blur' }
        ],
        // 部门负责人名字
        managerId: [
          { required: true, message: '部门负责人名字不能为空', trigger: 'blur' }],
        // 部门名称
        name: [
          { required: true, message: '部门名称不能为空', trigger: 'blur' },
          { min: 2, max: 10, message: '部门名称应为2-10个字符', trigger: 'blur' },
          { trigger: 'blur',
          // 自定义校验 判断部门名称是否重复
            validator: async(rule, value, callback) => {
              // value 为输入的编码name
              let result = await getDepartment()
              // 判断是否为编辑模式  当formData.id存在时就是编辑模式，添加模式下没有formData.id,这里的id是通过点击操作选项获取到的
              if (this.formData.id) {
                // 编辑模式下将本身数据排除在外，规避规则校验，否则有不合理的地方且不能修改部门信息
                result = result.filter(item => item.id !== this.formData.id)
              }
              // result数组中是否存在 value值
              if (result.some(item => item.name === value)) {
                callback(new Error('部门名称重复，请重试'))
              } else {
                callback()
              }
            }
          }
        ]
        // pid: [] 父级部门的id不需要校验
      }
    }
  },
  computed: {
    showTitle() {
      return this.formData.id ? '编辑部门' : '新增部门'
    }
  },
  created() {
    // 获取部门负责人数据
    this.getManagerList()
  },
  methods: {
    close() {
      // 可以初始化表单数据，做了resetFields完不成的工作，解决了标题显示问题
      this.formData = {
        code: '', // 部门编码
        introduce: '', // 部门介绍
        managerId: '', // 部门负责人名字
        name: '', // 部门名称
        pid: '' // 部门父级部门id
      }
      // 重置表单 但resetFields只能重置在模板中绑定的数据
      this.$refs.addDept.resetFields()
      // 修改父组件的值 子组件传给父组件 add-depet文件代码42行
      this.$emit('update:showDialog', false)
    },
    async getManagerList() {
      this.managerList = await getManagerList()
    },
    // 点击确认 提交并更新数据
    btnOK() {
      this.$refs.addDept.validate(async isOK => {
        if (isOK) {
          let msg = '添加'
          // 通过formData.id的有无判断是编辑还是新增
          if (this.formData.id) {
            // 编辑部门场景
            msg = '修改'
            await updateDepartment(this.formData)
          } else {
            // 新增部门场景
            // 延展数据，formData中虽然有pid，但经过点击获取的id会替换掉原来的值
            await addDepartment({ ...this.formData, pid: this.currentNodeId })
          }
          // 通知父组件更新
          this.$emit('updateDeparment')
          // 提示添加成功的提示消息
          this.$message.success(`部门${msg}成功`)
          // 方法封装复用 简化优化代码
          this.close()
        }
      })
    },
    // 获取组织的详情
    async getDepartmentDetail() {
      this.formData = await getDepartmentDetail(this.currentNodeId)
    }
  }
}
</script>
