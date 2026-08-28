<script setup lang="ts">
import navcomponents from '@/components/navcomponents.vue';
import homecomponents from '@/components/homecomponents.vue';
</script>
<template>
<div>
    <div > <navcomponents/></div>
    <div class="content-wrapper"><homecomponents/></div>
</div>
</template>
<style scoped>
.content-wrapper{
    margin-left: 400px; 
}
</style>