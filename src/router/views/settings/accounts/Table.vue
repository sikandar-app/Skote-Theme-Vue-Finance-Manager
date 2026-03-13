<template>
    <Layout>
      <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
      
      <b-row class="align-items-center">
        <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['accounts-all', 'accounts-create'])">
          <b-button @click="addAccount" variant="primary">Add Account</b-button>
        </b-col>
      </b-row>
      
      <b-card class="mb-4">
        <b-card-body>
          <b-table
            :items="accounts"
            :fields="tableFields"
            :current-page="currentPage"
            :total-rows="totalAccounts"
            responsive
          >
            <template #cell(actions)="row">
              <div class="text-end">
                <b-button v-if="$hasPermission(['accounts-all', 'accounts-edit'])" @click="editAccount(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-edit icon-edit"></i>
                </b-button>
                <b-button v-if="$hasPermission(['accounts-all', 'accounts-delete'])" @click="deleteAccount(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-trash icon-delete"></i>
                </b-button>
              </div>
            </template>
          </b-table>
  
          <b-pagination
            v-model="currentPage"
            :total-rows="totalAccounts"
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
        <p>Are you sure you want to delete this account?</p>
      </b-modal>
    </Layout>
  </template>
  
  <script>
  import Layout from "@/router/layouts/main.vue";
  import PageHeader from "@/components/page-header";
  import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';
  
  export default {
    page: {
      title: "Accounts",
      meta: [
        {
          name: "description",
          content: "Manage accounts in the system",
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
        title: "Accounts",
        accounts: [],
        totalAccounts: 0,
        currentPage: 1,
        perPage: 10,
        showDeleteModal: false,
        accountToDelete: null,
      };
    },
    created() {
      this.fetchAccounts();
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
      fetchAccounts() {
        const params = new URLSearchParams();
        params.append('page', this.currentPage);
        params.append('per_page', this.perPage);
  
        this.$http.get(`/accounts?${params.toString()}`)
          .then(response => {
            this.accounts = response.data.data;
            this.totalAccounts = response.data.total;
          });
      },
      addAccount() {
        this.$router.push({ name: 'AddAccount' });
      },
      editAccount(accountId) {
        this.$router.push({ name: 'EditAccount', params: { id: accountId } });
      },
      deleteAccount(accountId) {
        this.accountToDelete = accountId;
        this.showDeleteModal = true;
      },
      confirmDelete() {
        this.$http.delete(`/accounts/${this.accountToDelete}`).then(() => {
          this.fetchAccounts();
          this.showDeleteModal = false;
          this.accountToDelete = null;
        });
      }
    },
    watch: {
      currentPage() {
        this.fetchAccounts();
      }
    }
  };
  </script>
  