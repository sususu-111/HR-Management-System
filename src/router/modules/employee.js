import layout from '@/layout'
export default {
  path: '/employee',
  name: 'employee',
  component: layout,
  children: [{
    path: '',
    name: 'employee',
    component: () => import('@/views/employee'),
    meta: {
      title: '员工',
      icon: 'people'
    }
  }, {
    path: '/employee/detail/:id?', // 员工详情的地址
    component: () => import('@/views/employee/components/detail'),
    meta: {
      title: '员工详情' // 路由显示标题
    },
    hidden: true // 只想在左侧菜单显示一级菜单的话，让二级路由只有一个显示在左侧菜单中，则可以用hidden：true来隐藏其中一个不想显示的
  }]
}
