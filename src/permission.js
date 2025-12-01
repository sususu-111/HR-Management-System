// 主页权限验证
// 路由守卫配置
import router from './router'
import nprogress from 'nprogress'
import 'nprogress/nprogress.css'
import store from '@/store'

// 路由前置守卫
const whiteList = ['/login', '/404'] // 生成白名单,判断路由守卫是否放行
router.beforeEach(async(to, from, next) => {
  nprogress.start()
  if (store.getters.token) {
    // 存在token
    if (to.path === '/login') {
      next('/') // 当前页面在login页面(但未加载),直接跳转到主页
      // next(地址),next有地址时不会执行路由守卫,需手动解决进度条问题
      nprogress.done()
    } else {
      // 判断是否获取过资料
      if (!store.getters.userId) {
        await store.dispatch('user/getUserInfo')
      }
      // 有token但不在login页,放行
      next()
    }
  } else {
    // 没有token
    if (whiteList.includes(to.path)) {
      next()
    } else {
      // 访问其他路由页面 不在白名单里时则需跳转到login页面
      next('/login')
      nprogress.done()
    }
  }
})

// 路由后置守卫
router.afterEach((to, from, next) => {
  nprogress.done()
})
