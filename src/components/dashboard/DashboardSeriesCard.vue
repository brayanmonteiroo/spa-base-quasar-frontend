<script setup lang="ts">
import type { ApexOptions } from "apexcharts";
import { computed } from "vue";
import { colors, useQuasar } from "quasar";
import VueApexCharts from "vue3-apexcharts";
import type {
  DashboardSeriesPoint,
  DashboardSeriesRange
} from "@/services/dashboard";

const props = defineProps<{
  title: string;
  category: "users" | "audits";
  data: DashboardSeriesPoint[];
  loading?: boolean;
}>();

const timeRange = defineModel<DashboardSeriesRange>("timeRange", {
  default: "30d"
});

const $q = useQuasar();

const rangeOptions = [
  { label: "3 meses", value: "90d" as const },
  { label: "30 dias", value: "30d" as const },
  { label: "7 dias", value: "7d" as const }
];

const rangeLabel = computed(() => {
  const option = rangeOptions.find(item => item.value === timeRange.value);
  return option ? `Últimos ${option.label.toLowerCase()}` : "";
});

const values = computed(() =>
  props.data.map(point => ({
    date: point.date,
    value: point[props.category]
  }))
);

const total = computed(() =>
  values.value.reduce((sum, point) => sum + point.value, 0)
);

const chartSeries = computed(() => [
  {
    name: props.title,
    data: values.value.map(point => point.value)
  }
]);

const chartOptions = computed((): ApexOptions => {
  const isDark = $q.dark.isActive;
  const primary = colors.getPaletteColor("primary");
  const muted = isDark ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.45)";
  const grid = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const categories = values.value.map(point => point.date);

  return {
    chart: {
      type: "area",
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "Roboto, sans-serif",
      background: "transparent",
      animations: {
        enabled: true,
        speed: 400
      }
    },
    colors: [primary],
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: 2.5
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.35,
        opacityTo: 0.02,
        stops: [0, 95, 100]
      }
    },
    grid: {
      borderColor: grid,
      strokeDashArray: 3,
      padding: {
        left: 8,
        right: 8
      }
    },
    markers: {
      size: 0,
      hover: { size: 5 }
    },
    xaxis: {
      categories,
      tickAmount: Math.min(6, Math.max(categories.length - 1, 1)),
      labels: {
        rotate: 0,
        style: {
          colors: muted,
          fontSize: "11px"
        },
        formatter: (value: string) => {
          const date = new Date(`${value}T00:00:00`);
          if (Number.isNaN(date.getTime())) {
            return value;
          }

          return date.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short"
          });
        }
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false }
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: {
        style: {
          colors: muted,
          fontSize: "11px"
        },
        formatter: (value: number) => String(Math.round(value))
      }
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      x: {
        formatter: (_value, opts) => {
          const index = opts?.dataPointIndex ?? 0;
          const category = categories[index] ?? "";
          const date = new Date(`${category}T00:00:00`);
          if (Number.isNaN(date.getTime())) {
            return category;
          }

          return date.toLocaleDateString("pt-BR");
        }
      }
    },
    legend: { show: false }
  };
});
</script>

<template>
  <q-card flat bordered class="series-card">
    <q-card-section class="row items-start justify-between q-col-gutter-sm">
      <div class="col">
        <div class="text-subtitle1 text-weight-medium">{{ title }}</div>
        <div class="text-caption text-grey-7">{{ rangeLabel }}</div>
      </div>
      <div class="col-auto">
        <q-btn-toggle
          v-model="timeRange"
          unelevated
          no-caps
          toggle-color="primary"
          color="grey-3"
          text-color="grey-8"
          class="range-toggle"
          :options="rangeOptions"
        />
      </div>
    </q-card-section>

    <q-card-section class="q-pt-none">
      <q-skeleton v-if="loading" height="280px" square />

      <div v-else-if="data.length === 0" class="text-body2 text-grey-7">
        Sem dados no período.
      </div>

      <div v-else>
        <div class="text-caption text-grey-7 q-mb-sm">
          Total no período: <strong>{{ total }}</strong>
        </div>
        <VueApexCharts
          type="area"
          height="280"
          width="100%"
          :options="chartOptions"
          :series="chartSeries"
        />
      </div>
    </q-card-section>
  </q-card>
</template>

<style scoped lang="scss">
.series-card {
  border-radius: 12px;
}

.range-toggle {
  border-radius: 8px;
  overflow: hidden;
  gap: 2px;

  :deep(.q-btn) {
    min-height: 36px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.02em;
  }
}
</style>
