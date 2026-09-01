
import { createRouter, createWebHistory } from 'vue-router'
import Content from '../views/Content.vue'
import loginview from '@/views/loginview.vue'
// 路由配置
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path:'/Content',
      component:Content
    },
    {
      path:'/',
      component:loginview 
    }
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 拿token
  const token = localStorage.getItem('accessToken')

  //如果要去的页面是 /Content
  if (to.path === '/Content') {
    // 如果有token
    if (token) {
      // 进入
      next()   
    } else {
      // 没有token返回登录页
      next('/') 
    }
  } else {
    // 其他页面直接进入
    next()
  }
})
export default router
