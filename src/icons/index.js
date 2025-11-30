import Vue from 'vue'
import SvgIcon from '@/components/SvgIcon'// svg component

// register globally
Vue.component('svg-icon', SvgIcon) // 全局注册组件

// require.context(目标目录,是否扫描子目录,正则表达式),用于扫描目录中的文件
const req = require.context('./svg', false, /\.svg$/)
const requireAll = requireContext => requireContext.keys().map(requireContext)
// 上述两行代码将所有的svg(图片)都引用到了项目中
requireAll(req) // 调用函数
