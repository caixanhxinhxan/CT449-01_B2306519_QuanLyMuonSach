<template>
  <router-view />
</template>

<style>
body { background: #f4f6f9; }
.sidebar { min-height: 100vh; background: #1f2937; }
.sidebar .nav-link { color: #cbd5e1; border-radius: .5rem; }
.sidebar .nav-link:hover { background: #374151; color: #fff; }
.sidebar .nav-link.router-link-exact-active { background: #0d6efd; color: #fff; }
.form-control[readonly] { background-color: #e9ecef; }
</style>
