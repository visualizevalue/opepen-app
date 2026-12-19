<template>
  <section class="items">
    <SetPreviewImage :data="submission" :edition="1" @click="open" />
    <SetPreviewImage :data="submission" :edition="4" @click="open" />
    <SetPreviewImage :data="submission" :edition="5" @click="open" />
    <SetPreviewImage :data="submission" :edition="10" @click="open" />
    <SetPreviewImage :data="submission" :edition="20" @click="open" />
    <SetPreviewImage :data="submission" :edition="40" @click="open" />

    <ImageModal v-model:open="zoomed" :image="image" :name="name" :tagline="tagline" />
  </section>
</template>

<script setup lang="ts">
const { submission } = defineProps<{ submission: SetSubmission }>()

const edition: Ref<EditionType> = ref(1)
const zoomed = ref(false)
// Whichever artwork the cell is currently showing, which may not be the
// edition's default once the viewer has cycled through a dynamic set.
const activeImage = ref()
const image = computed(
  () => activeImage.value || submission[`edition${edition.value}Image`] || DEFAULT_TOKEN_IMAGE,
)
const name = computed(() =>
  submission ? submission[`edition${edition.value}Name`] : `Unrevealed`,
)
const tagline = computed(() => EDITIONS[edition.value]?.tagline)

const open = ({ edition: ed, image: img }: { edition: EditionType; image?: object }) => {
  edition.value = ed
  activeImage.value = img
  zoomed.value = true
}
</script>

<style scoped>
/*
 * The six editions at one size, three across: the whole set reads at a glance
 * and fits a phone screen and a desktop window without scrolling.
 */
.items {
  --set-gap-x: var(--size-2);
  --set-gap-y: var(--size-2);
  --set-caption-height: 1.75rem;

  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--set-gap-y) var(--set-gap-x);

  @container (min-width: 30rem) {
    --set-gap-x: var(--size-4);
    --set-gap-y: var(--size-3);
  }
}
</style>
