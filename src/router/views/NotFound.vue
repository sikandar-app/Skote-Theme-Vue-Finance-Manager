<script>
import Layout from "../layouts/main";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";

/**
 * Dashboard Component
 */
export default {
  page: {
    title: "NotFound",
    meta: [
      {
        name: "The page you are looking for does not exist.",
        content: appConfig.description,
      },
    ],
  },
  components: {
    Layout,
    PageHeader
  },
  data() {
    return {
      title: "Page Not Found",
      users: [],

      items: [
        {
          text: "Dashboard",
          href: "/",
        },
        {
          text: "Page Not Found",
          active: true,
        },
      ]
    };
  },
  methods: {
    fetchUsers() {
      this.$http.get('/users').then(response => {
        this.users = response.data;
      });
    },
  },
};
</script>

<template>
  <Layout>
    <PageHeader :title="title" :items="items" />
    <router-link to="/">Go back to Home</router-link>
  </Layout>
</template>