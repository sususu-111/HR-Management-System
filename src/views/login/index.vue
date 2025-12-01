<template>
  <div class="login-container">
    <div class="logo" />
    <div class="form">
      <h1>登录</h1>
      <el-card shadow="never" class="login-card">
        <!--登录表单-->
        <!-- el-form ——> el-form-item ——> el-input -->
        <!-- ref绑定表单元素，:model 用于绑定整个表单的数据对象，:rules 用于绑定规则。参考element-ui的配置属性 -->
        <el-form ref="form" :model="loginForm" :rules="loginRules">
          <!-- prop用来指定当前表单项对应的数据模型中的字段名，它主要配合表单校验和数据绑定使用。参考element-ui的配置属性 -->
          <el-form-item prop="mobile">
            <el-input v-model="loginForm.mobile" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="loginForm.password" show-password placeholder="请输入密码" />
          </el-form-item>
          <el-form-item prop="isAgree">
            <el-checkbox v-model="loginForm.isAgree">
              用户平台使用协议
            </el-checkbox>
          </el-form-item>
          <el-form-item>
            <el-button style="width:350px" type="primary" @click="login">登录</el-button>
          </el-form-item>
          <el-button @click="testAxios">测试一下</el-button>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        mobile: '',
        password: '',
        isAgree: false
      },
      // 设置规则,规则的配置项同理参考element-ui的配置属性
      loginRules: {
        mobile: [{
          required: true,
          message: '请输入手机号',
          trigger: 'blur'
        }, {
          pattern: /^1[3-9]\d{9}$/,
          message: '手机号格式错误',
          trigger: 'blur'
        }],
        password: [{
          required: true,
          message: '请输入密码',
          trigger: 'blur'
        }, {
          min: 6,
          max: 16,
          message: '密码长度应为6-16位之间',
          trigger: 'blur'
        }],
        // require只能检测 null undefined ''
        isAgree: [{
          // validator自定义函数，参考element-ui官方文档的解释
          validator: (rule, value, callback) => {
            // rule校验规则
            // value校验的值
            // callback 函数 类似于 promise的resolve和reject
            value ? callback() : callback(new Error('使用时必须勾选用户使用协议'))
            /* if (value) {
               // 如果 value 为 true (用户勾选了)
               callback(); // 调用 callback，不传递任何参数，表示校验通过
               } else {
               // 如果 value 为 false (用户未勾选)
               // 调用 callback，并传递一个 Error 对象，Error 的消息就是要显示的错误提示
               callback(new Error('使用时必须勾选用户使用协议'))
               }
               对于上述三元表达式的解读
               */
          }
        }]
      }
    }
  },
  methods: {
    // 实现表单整体校验
    login() {
      // 使用自定义函数validator中的validate方法来校验
      this.$refs.form.validate((isOK) => {
        if (isOK) {
          this.$store.dispatch('user/login', this.loginForm)
        }
      })
    },
    testAxios() {
      request({
        url: '/sys/login',
        method: 'post',
        data: {
          mobile: '13800000002',
          // 密码为 itHeiMa@ + 当天的时间例（20251201）
          password: 'itHeiMa@20251201'
        }
      })
    }
  }
}
</script>

<style lang="scss">
.login-container {
  display: flex;
  align-items: stretch;
  height: 100vh;
  .logo {
    flex: 3;
    background: rgba(38, 72, 176) url(../../assets/common/login_back.png)
      no-repeat center / cover;
    border-top-right-radius: 60px;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding: 0 100px;
    .icon {
      background: url(../../assets/common/logo.png) no-repeat 70px center /
        contain;
      width: 300px;
      height: 50px;
      margin-bottom: 50px;
    }
    p {
      color: #fff;
      font-size: 18px;
      margin-top: 20px;
      width: 300px;
      text-align: center;
    }
  }
  .form {
    flex: 2;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-left: 176px;
    .el-card {
      border: none;
      padding: 0;
    }
    h1 {
      padding-left: 20px;
      font-size: 24px;
    }
    .el-input {
      width: 350px;
      height: 44px;
      .el-input__inner {
        background: #f4f5fb;
      }
    }
    .el-checkbox {
      color:#606266;
    }
  }
}
</style>
