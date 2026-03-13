<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    
    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['shipping-services-all', 'shipping-services-create'])">
        <b-button @click="addShippingService" variant="primary">Add Shipping Service</b-button>
      </b-col>
    </b-row>
    
    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="shippingServices"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalShippingServices"
          responsive
        >
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="$hasPermission(['shipping-services-all', 'shipping-services-edit'])" @click="editShippingService(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['shipping-services-all', 'shipping-services-delete'])" @click="deleteShippingService(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalShippingServices"
          :per-page="perPage"
          class="mt-2 justify-content-end"
          size="sm"
        />
      </b-card-body>
    </b-card>

    <b-modal
      v-model="showDeleteModal"
      title="Confirm Delete"
      ok-title="Delete"
      @ok="confirmDelete"
    >
      <p>Are you sure you want to delete this shipping service?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Shipping Services",
    meta: [
      {
        name: "description",
        content: "Manage shipping services in the system",
      },
    ],
  },
  components: {
    Layout,
    PageHeader,
    BTable,
    BButton,
    BModal,
    BCard,
    BCardBody,
    BPagination,
    BRow,
    BCol
  },
  data() {
    return {
      title: "Shipping Services",
      shippingServices: [],
      totalShippingServices: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      shippingServiceToDelete: null,
    };
  },
  created() {
    this.fetchShippingServices();
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'created_at', label: 'Created At' },
        { key: 'updated_at', label: 'Updated At' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    fetchShippingServices() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);

      this.$http.get(`/shipping-services?${params.toString()}`)
        .then(response => {
          this.shippingServices = response.data.data;
          this.totalShippingServices = response.data.total;
        });
    },
    addShippingService() {
      this.$router.push({ name: 'AddShippingService' });
    },
    editShippingService(shippingServiceId) {
      this.$router.push({ name: 'EditShippingService', params: { id: shippingServiceId } });
    },
    deleteShippingService(shippingServiceId) {
      this.shippingServiceToDelete = shippingServiceId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/shipping-services/${this.shippingServiceToDelete}`).then(() => {
        this.fetchShippingServices();
        this.showDeleteModal = false;
        this.shippingServiceToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchShippingServices();
    }
  }
};
</script>
