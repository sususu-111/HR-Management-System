import Vue from 'vue'

import 'normalize.css/normalize.css' // A modern alternative to CSS resets

import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
// import locale from 'element-ui/lib/locale/lang/en' // lang i18n  开启英文模式时启用

import '@/styles/index.scss' // global css

import App from './App'
import store from './store'
import router from './router'

import '@/icons' // icon
import '@/permission' // permission control

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online ! ! !
 */
// 仅在生产环境使用mockjs
// if (process.env.NODE_ENV === 'production') {
//   const { mockXHR } = require('../mock')
//   mockXHR()
// }

// set ElementUI lang to EN
// Vue.use(ElementUI, { locale })
// 如果想要中文版 element-ui，按如下方式声明
Vue.use(ElementUI)

Vue.config.productionTip = false

// 封装自定义指令 用来控制操作权限
Vue.directive('permission', {
  inserted(el, binding) {
    // el 是添加自定义指令的元素的dom对象
    // binding  是v-permission="表达式"中 表达式的值
    // 使用可选链操作符 规避取不到值的情况
    const points = store.state.user.userInfo?.roles?.points || [] // 该用户是否存在信息操作权
    if (!points.includes(binding.value)) {
      // 线上的权限数据要和线下的代码对应   例如：添加权限时，权限的标识需要和v-permission中的表达式的值对应
      // points中不存在指定值时
      el.remove() // 删除该元素
      // el.disabled = true // 禁用该元素
    }
  }
})

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
