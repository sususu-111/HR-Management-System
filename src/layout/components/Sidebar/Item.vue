<script>
export default {
  name: 'MenuItem',
  functional: true, // 函数式组件——高性能渲染纯展示型内容
  // 是 Vue 中一种轻量级、无状态、无实例的组件类型，核心特点是 “仅接收 props → 渲染 UI”，没有响应式数据、生命周期、this 上下文，性能远高于普通组件，适合纯展示型场景
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  },
  // 渲染函数
  render(h, context) {
    const { icon, title } = context.props
    const vnodes = []

    if (icon) {
      if (icon.includes('el-icon')) {
        vnodes.push(<i class={[icon, 'sub-el-icon']} />)
      } else {
        // 渲染icon图标
        vnodes.push(<svg-icon icon-class={icon}/>)
      }
    }

    if (title) {
      // 渲染title标题
      vnodes.push(<span slot='title'>{(title)}</span>)
    }
    return vnodes // 渲染节点
  }
}
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
</style>
