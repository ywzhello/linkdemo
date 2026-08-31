<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref } from 'vue';
import { login } from '@/api/login';
import {regionMapCN }from '../utils/country'

const router = useRouter()

// 接收模板v-model传来的手机号和密码
const phoneNumber = ref<string>('')
const password = ref<string>('')
// 接收模板v-model传来的国家开头号
const countryCode =  ref<string>('')
// const chosecountry =  (item:any)=>{
//   countryCode.value= item.code
// }
// 登录点击事件
const handleLogin = async () => {

  try {
    // 请求体
    const body = {
      countryCode: countryCode.value,      
      phoneNumber:countryCode.value + phoneNumber.value,
      password: password.value,
    }
    // 调用封装好的登录函数，发送登录post请求把结果保存到result
    const result = await login(body)
  // console.log('完整响应', result)
    // 没有错误，登录成功
    if (result.error === 0) {
      //保存token到 localStorage，给后续所有请求使用
      const { at, rt, user } = result.data
      localStorage.setItem('accessToken', at)
      localStorage.setItem('refreshToken', rt)
      // user用户信息是object
      localStorage.setItem('userInfo', JSON.stringify(user))

      // 跳转
      router.push('/neirong')
    } else {
  switch (result.error) {
    case 10001:
      alert('密码错误')
      break
    case 10003:
      alert('用户不存在')
      break
    case 10004:
      alert(
        `账号不属于当前区域，账号区域：${result.data?.region}`,
      )
      break
    case 400:
      alert('登录参数错误，请检查手机号、区号和密码')
      break
    case 407:
      alert('当前 AppId 没有登录权限')
      break
    default:
      alert(
        result.msg ||
        `登录失败，错误码：${result.error}`,
      )
  }
}
  } catch (error) {
    console.error('登录异常', error)
     alert('登录出错') 
  }
}
</script>  
<template>

<div class='card'>
  <div class="card-logo">
        <img src="../prc/snlogo.png" alt="">
    <span class=" iconfont icon-welcome1"></span>

  </div>
  <div class="card-login">
      <div class="login-font">login in</div>
    <select v-model="countryCode" class="country">
      <option value="">请选择国家</option>
      <option v-for="item in regionMapCN" :key="item.code" :value="item.code">
          {{ item.name }}
      </option>
    </select>
    <input type="text" v-model="phoneNumber" placeholder="请输入手机号">
    <input type='password' v-model="password" placeholder="请输入密码">
    <button @click="handleLogin" class="login-btn">登录</button>
  </div>
</div>

</template> 
<style scoped>
body{
  overflow: hidden;
}
.card{

    height:500px;
    width: 800px;
    margin:350px auto 0;;
    border-radius: 20px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    display: flex;

}
.card-logo{
    height: 500px;
    width: 400px;
    border-right: solid 1px rgb(175, 175, 175);
    padding: 50px;
}
img{
  height: 100px;
  display: block;
  margin: 0 auto;

}
.icon-welcome1{
   font-size:150px;
   color: #bdd4d3;
   margin-top: 50px;
   display: block;
}
.login-font{
  height: 50px;
  width: 300px;
  font-size:25px;
  text-align: center;
  line-height: 50px;
  margin: 0 auto;

  margin-top: 40px;
}
.card-login{
    height: 500px;
    width: 400px;
  background-color: #fff;
}
.country{
    height:30px;
    width: 330px;
    margin-left: 30px;
    margin-top: 40px;
   border: none;
  border-bottom: 1px solid #94f7f2;
  outline: none;
}
input{
  font-size:18px;
    display: block;
    height: 50px;
    width: 330px;
    margin: 0 auto;
    margin-top: 40px;
   outline: none;
   border: none;
   border-bottom: solid 1px #94f7f2;

}
.login-btn{
  height: 40px;
  width: 320px;
  display: block;
  margin: 0 auto;
  margin-top: 60px;
  border: 3px solid rgb(179, 229, 248);
 background-color: #94f7f2;
 color: white;
  border-radius: 10px;
}
</style>
