<template>
  <Layout>
    <PageHeader :title="`Order Products : ${orderNumber || 'Loading...'}`" :items="[
      { text: 'Dashboard', href: '/' },
      { text: 'Orders', href: '/orders' },
      { text: 'Details', active: true }
    ]" />
    <b-row class="align-items-center">
      <b-card class="shadow border-0 p-0">
        <b-card-body class="p-0">
            <b-row>
                <b-col cols="12" class="p-0">
                <b-card title="Products" v-if="orderNumber" class="p-0">
                    <products :order-id="orderNumber"></products>
                </b-card>
                <b-card title="Products" class="p-0" v-else>
                    <p>No products found</p> 
                </b-card>
            </b-col>
          </b-row>
          <b-row class="mt-3">
            <b-col cols="12" class="text-end">
              <b-button @click="goBack" variant="secondary">Back to Orders</b-button>
            </b-col>
          </b-row>
        </b-card-body>
      </b-card>
    </b-row>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BRow, BCol, BButton } from "bootstrap-vue-next";
import Products from "@/components/common/Products.vue";

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BRow,
    BCol,
    BButton,
    Products
  },
  data() {
    return {
      orderNumber: this.$route.params.orderNumber, // Order object to hold fetched data
    };
  },
};
</script>
