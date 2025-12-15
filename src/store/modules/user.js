import { getToken, setToken, removeToken } from '@/utils/auth'
import { login, getUserInfo } from '@/api/user'
import { constantRoutes } from '@/router'
import { resetRouter } from '@/router'
const state = {
  token: getToken(), // 从缓存中读取初始值,从utils文件夹下的已封装好的方法中按需导入
  userInfo: {}, // 存储用户基本资料
  routes: constantRoutes // 新建一个路由信息 初始值为静态路由信息
}

const mutations = {
  setToken(state, token) {
    state.token = token // 之设置了Vuex中的数据，此时还并未存储到缓存（本地）中
    // 同步到缓存，从utils文件夹下的已封装好的方法中按需导入
    setToken(token)
  },
  removeToken(state) {
    // 删除Vuex的token，并删除缓存中的token
    state.token = null
    removeToken()
  },
  setUserInfo(state, userInfo) {
    // 存储用户基本信息
    state.userInfo = userInfo
  },
  setRoutes(state, newRoutes) {
    // 存储新的路由信息
    state.routes = [...constantRoutes, ...newRoutes]
  }
}

const actions = {
  // action中传2个参数，第一个是context上下文，第二个是传入参数value/data
  async login(context, data) {
    // todo: 调用登录接口
    const token = await login(data)
    // 会返回一个token 123456
    context.commit('setToken', token)
  },
  // 获取用户基本资料
  async getUserInfo(context) {
    const result = await getUserInfo()
    context.commit('setUserInfo', result)
    return result // 返回用户信息
  },
  // 退出登录
  logout(context) {
    context.commit('removeToken') // 删除token
    context.commit('setUserInfo', {}) // 设置用户信息为空对象
    resetRouter() // 重置路由
  }
}

export default {
  namespaced: true, // 开启命名空间，主要用于解决组件名冲突、模块/作用域隔离等问题
  state,
  mutations,
  actions
}
