import axios from 'axios'
import store from '@/store' // store文件夹下的index中存有便捷访问数据的方法
import { Message } from 'element-ui'
import router from '@/router'

// 创建一个新的axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // 基础地址
  timeout: 20000 // 超时时间 在导出员工excel表格时需要延长超时时间，接口响应时间建议为20s(20000ms),正常应为5000ms
})

// 请求拦截器
service.interceptors.request.use((config) => {
  // 注入token
  // 1.token存在的情况
  if (store.getters.token) {
    // 格式：Bearer + 空格 + Token（后端约定的鉴权格式，必须严格匹配）
    config.headers.Authorization = `Bearer ${store.getters.token}`
  }
  return config
}, (error) => {
  // 失败时执行promise
  return Promise.reject(error)
})

// 响应拦截器
service.interceptors.response.use((response) => {
  // 判断是否为Blob类型 文件下载接口返回二进制流
  if (response.data instanceof Blob) return response.data // 直接返回Blob对象
  // 此处的axios默认包裹了data
  const { data, message, success } = response.data // 默认的是json格式
  // 成功时返回数据
  if (success) {
    return data
  } else {
    // 失败时返回提示错误信息
    Message({ type: 'error', message }) // 利用element-ui组件返回提示错误信息
    return Promise.reject(new Error(message))
  }
}, async(error) => {
  // token超时（失效）
  if (error.response.status === 401) {
    Message({ type: 'warning', message: '用户登录信息失效，请重新登录' })
    await store.dispatch('user/logout') // 调用action退出登录
    // 退出登陆后主动跳转至登录页
    router.push('/login')
    return Promise.reject(error) // 主动退出不再弹出下面的信息并提示错误信息
  }
  // error.message
  Message({ type: 'error', message: error.message }) // 利用element-ui组件返回提示错误信息
  return Promise.reject(error)
})
export default service
