<template>
    <div v-if="loaderVisible" class="custom-loader-overlay">
        <b-spinner label="Loading..." variant="secondary" />
    </div>
</template>

<script>
import { mapState } from "vuex";

export default {
    computed: {
        ...mapState({
            loaderVisible: (state) => state.layout.loader.export, // Map Vuex loader state
        }),
    },
};
</script>
<style scoped>
.custom-loader-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.4);
    /* Semi-transparent background */
    backdrop-filter: blur(5px);
    /* Blur effect */
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.custom-loader-overlay .b-spinner {
    color: #6c757d;
    /* Grey color for the spinner */
}
</style>