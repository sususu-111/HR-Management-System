import layout from '@/layout'

export default {
  // 路由信息
  path: '/department',
  name: 'department',
  component: layout, // 一级路由
  children: [{
    path: '', // 二级路由地址为空时 表示 /department 显示一级路由 + 二级路由
    // 路由懒加载——按需加载路由对应的组件代码
    component: () => import('@/views/department'),
    name: 'department', // 可以用来跳转 也可以用来标记路由
    meta: {
      // 路由元信息，用于存储数据
      icon: 'tree', // 侧边导航的图标
      title: '组织' // 侧边导航的标题
    }
  }]
}
