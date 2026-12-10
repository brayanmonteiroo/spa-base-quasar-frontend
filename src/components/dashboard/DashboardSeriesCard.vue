<script setup lang="ts">
import { computed } from "vue";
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

const chartGeometry = computed(() => {
  const width = 640;
  const height = 220;
  const paddingX = 12;
  const paddingY = 16;
  const points = values.value;

  if (points.length === 0) {
    return {
      width,
      height,
      areaPath: "",
      linePath: "",
      max: 0
    };
  }

  const maxValue = Math.max(...points.map(point => point.value), 1);
  const stepX =
    points.length === 1 ? 0 : (width - paddingX * 2) / (points.length - 1);

  const coords = points.map((point, index) => {
    const x = paddingX + index * stepX;
    const y =
      height - paddingY - (point.value / maxValue) * (height - paddingY * 2);

    return { x, y };
  });

  const linePath = coords
    .map((point, index) =>
      index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`
    )
    .join(" ");

  const first = coords[0];
  const last = coords[coords.length - 1];
  const areaPath =
    first === undefined || last === undefined
      ? ""
      : `${linePath} L ${last.x} ${height - paddingY} L ${first.x} ${height - paddingY} Z`;

  return {
    width,
    height,
    areaPath,
    linePath,
    max: maxValue
  };
});

const total = computed(() =>
  values.value.reduce((sum, point) => sum + point.value, 0)
);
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
          dense
          unelevated
          toggle-color="primary"
          color="grey-3"
          text-color="grey-8"
          :options="rangeOptions"
        />
      </div>
    </q-card-section>

    <q-card-section class="q-pt-none">
      <q-skeleton v-if="loading" height="220px" square />

      <div v-else-if="data.length === 0" class="text-body2 text-grey-7">
        Sem dados no período.
      </div>

      <div v-else>
        <div class="text-caption text-grey-7 q-mb-sm">
          Total no período: <strong>{{ total }}</strong>
        </div>
        <svg
          class="series-chart"
          :viewBox="`0 0 ${chartGeometry.width} ${chartGeometry.height}`"
          role="img"
          :aria-label="title"
        >
          <defs>
            <linearGradient
              :id="`series-fill-${category}`"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stop-color="var(--q-primary)"
                stop-opacity="0.35"
              />
              <stop
                offset="95%"
                stop-color="var(--q-primary)"
                stop-opacity="0.02"
              />
            </linearGradient>
          </defs>
          <path
            :d="chartGeometry.areaPath"
            :fill="`url(#series-fill-${category})`"
          />
          <path
            :d="chartGeometry.linePath"
            fill="none"
            stroke="var(--q-primary)"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </q-card-section>
  </q-card>
</template>

<style scoped lang="scss">
.series-card {
  border-radius: 12px;
}

.series-chart {
  display: block;
  width: 100%;
  height: 220px;
}
</style>
