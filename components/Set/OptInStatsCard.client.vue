<template>
  <section v-if="demand > 0">
    <Card class="static">
      <header>
        <SectionTitle>Demand Stats</SectionTitle>
        <Button
          v-if="isSetCreator || isAdmin"
          :disabled="isLoading"
          @click="downloadSubscribersCSV"
          class="button"
        >
          {{ isLoading ? 'Loading...' : 'Subscribers CSV' }}
        </Button>
        <span v-if="lastUpdatedStr">
          <span class="visible-md">Last updated</span>
          {{ lastUpdatedStr }}
        </span>
      </header>

      <Progress :percent="demand" :class="{ muted: demand < 50 }" />

      <Table>
        <thead>
          <tr>
            <td>Edition</td>
            <td>Holders</td>
            <td>Opt-Ins</td>
            <td>Demand</td>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(edition, key) in EDITIONS">
            <td>{{ edition.name }}</td>
            <td>{{ submission.submission_stats?.holders[key] }}</td>
            <td>{{ submission.submission_stats?.demand[key] }}</td>
            <td>
              <span>{{ asPercentageOf(submission.submission_stats?.demand[key], key) }}%</span>
              <Icon type="check" :style="{ color: demandColor(key) }" />
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>Overall</td>
            <td>{{ submission.submission_stats?.holders.total }}</td>
            <td>{{ submission.submission_stats?.demand.total }}</td>
            <td>
              <span>
                {{
                  formatNumber(
                    Math.round(((submission.submission_stats?.demand.total || 0) / 80) * 100),
                  )
                }}%
              </span>
              <Icon
                type="check"
                :style="{
                  color:
                    demand >= 100
                      ? 'var(--success)'
                      : demand >= 50
                        ? 'var(--yellow)'
                        : 'var(--error',
                }"
              />
            </td>
          </tr>
        </tfoot>
      </Table>

      <header class="value-header">
        <SectionTitle>Opt-In Value</SectionTitle>
      </header>

      <div class="market-value">
        <p class="stat">
          <span class="line">{{ marketDemand.eth }} ETH</span>
          <span class="line usd">{{ marketDemand.usd }} USD</span>
        </p>
        <p class="note">Opt-ins at the unrevealed floor price of each edition.</p>
      </div>

      <SetConsensusBreakdown
        v-if="submission.submission_stats?.holders.total"
        :submission="submission"
        :last-updated="lastUpdated"
      />
    </Card>
  </section>
</template>

<script setup lang="ts">
import { useAsyncState } from '@vueuse/core'

const { submission, lastUpdated } = defineProps<{
  submission: SetSubmission
  lastUpdated: number
}>()

const isSetCreator = computed(
  () => currentAddress.value?.toLowerCase() === submission.creator?.toLowerCase(),
)

const now = useNow()
const lastUpdatedStr = ref()
watch(now, () => {
  if (!lastUpdated) return
  lastUpdatedStr.value = timeAgo(DateTime.fromSeconds(lastUpdated))
})

const demand = computed(() => getDemandPercentage(submission))

const marketDemand = await useSetEthDemand(submission)

const demandColor = (edition: EditionType) => {
  const demand = getEditionDemandPercentage(submission, edition)

  return demand >= 100 ? 'var(--success)' : demand >= 50 ? 'var(--yellow)' : 'var(--error)'
}

const downloadCSV = async () => {
  const subscribers = await fetchPaginated(`/set-submissions/${submission.uuid}/subscribers`)
  const addresses = subscribers.map((s) => s.address)
  downloadCsv(addresses, `${submission.name}-subscribers.csv`)
}

const { isLoading, execute: downloadSubscribersCSV } = useAsyncState(downloadCSV, null, {
  immediate: false,
  onError: (e) => console.error('CSV download failed:', e),
})
</script>

<style scoped>
.card {
  gap: var(--spacer);
  overflow: hidden;
  padding-top: calc(var(--spacer) + var(--size-1));
}

.progress {
  position: absolute;
  top: 0;
  left: 0;
  /* Square: this no longer sits inside a rounded card. */
  border-radius: 0;

  :deep(.primary-bar),
  :deep(.secondary-bar) {
    border-radius: 0;
  }
}

header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;

  > .button {
    width: fit-content;
    margin-left: auto;
    margin-right: var(--spacer);
  }
}

.icon {
  display: block;
  width: var(--size-4);
}

td:not(:first-child) {
  text-align: right;
}

td:last-child {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--spacer-sm);
}

/* A second block inside the same cell: give it air above. */
.value-header {
  margin-top: var(--spacer);
}

.market-value {
  display: grid;
  gap: var(--spacer-sm);

  p {
    @mixin ui-font;
  }

  /* The ETH figure leads; the dollar figure is the same size, one step quieter. */
  .stat {
    display: grid;
    justify-items: start;
    gap: var(--size-1);
    font-size: var(--font-xl);
    font-variant-numeric: tabular-nums;
    letter-spacing: var(--letter-spacing-sm);
    line-height: 1.1;
    color: var(--color);

    .line {
      white-space: nowrap;
    }

    .usd {
      color: var(--muted);
    }
  }

  .note {
    font-size: var(--font-sm);
    color: var(--muted);
  }
}
</style>
