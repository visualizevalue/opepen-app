<template>
  <figure class="preview" :class="{ cyclable: images.length > 1 }">
    <div class="frame">
      <Image
        :image="image"
        :version="version"
        class="appear"
        auto-embed
        :aspect-ratio="1"
        @click="$emit('click', { edition, image })"
      />

      <!-- Dynamic sets carry an artwork per token in the edition; step through them. -->
      <template v-if="images.length > 1">
        <button class="cycle prev" :aria-label="`Previous ${label}`" @click.stop="step(-1)">
          <Icon type="chevron-left" />
        </button>
        <button class="cycle next" :aria-label="`Next ${label}`" @click.stop="step(1)">
          <Icon type="chevron-right" />
        </button>
      </template>
    </div>

    <!-- Always on: which edition this is, and what the piece is called. -->
    <figcaption>
      <span class="name" :title="label">{{ label }}</span>
      <span class="edition" :title="tagline">{{ position }}/{{ edition }}</span>
    </figcaption>
  </figure>
</template>

<script setup>
const { data, edition } = defineProps({
  data: Object,
  edition: Number,
})
defineEmits(['click'])

const FALLBACK = `https://opepen.nyc3.cdn.digitaloceanspaces.com/token.svg`

const images = computed(() => {
  const single = data?.[`edition${edition}Image`]
  const dynamic = data?.dynamicSetImages

  // The 1/1 has a single artwork by definition.
  if (!data || edition === 1 || !dynamic) return single ? [single] : []

  const list = []
  for (let i = 1; i <= edition; i++) {
    const found = dynamic[`image${edition}_${i}`]
    if (found) list.push(found)
  }

  return list.length ? list : single ? [single] : []
})

const index = ref(0)
// Guard against the set reloading with fewer artworks than we point at.
watch(images, (list) => {
  if (index.value > list.length - 1) index.value = 0
})

const step = (direction) => {
  const count = images.value.length
  if (!count) return

  index.value = (index.value + direction + count) % count
}

const image = computed(() => images.value[index.value] || (data ? undefined : FALLBACK))
const version = computed(() =>
  image.value?.isAnimated || image.value?.isWebRendered ? '' : 'sm',
)

const name = computed(() => (data ? data[`edition${edition}Name`] : `Unrevealed`))
const tagline = computed(() => EDITIONS[edition]?.tagline)
// Unnamed pieces fall back to the edition itself, so a caption is never blank.
const label = computed(() => name.value || tagline.value)
// The token on show within its edition; a print edition is always the first.
const position = computed(() => (images.value.length > 1 ? index.value + 1 : 1))
</script>

<style scoped>
.preview {
  min-width: 0;
  margin: 0;
}

.frame {
  position: relative;

  > .image {
    cursor: zoom-in;
    border-radius: var(--border-radius);

    &.loaded {
      background: var(--background);

      :deep(.image) {
        background: var(--background);
      }
    }

    :deep(.image) {
      border-radius: var(--border-radius);
    }
  }
}

/*
 * One line, fixed height: the name on the left, the edition on the right.
 * The height is a variable so a parent can size the grid to fit a viewport.
 */
figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--size-2);
  height: var(--set-caption-height, 1.75rem);
  padding-top: var(--size-1);
  min-width: 0;
}

.name {
  @mixin ui-font;
  font-size: var(--font-sm);
  color: var(--color);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.edition {
  flex-shrink: 0;
  font-family: var(--font-family-brand);
  font-size: var(--label-font-size);
  font-variant-numeric: tabular-nums;
  letter-spacing: var(--label-letter-spacing);
  color: var(--muted);
}

/*
 * The visible disc is small so it does not sit on the artwork; the button
 * around it is a full-height strip, so it is still easy to hit with a thumb.
 */
.cycle {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(2.75rem, 30%);
  padding: 0;
  border: 0;
  background: none;
  color: var(--color);
  cursor: pointer;
  opacity: 0;
  transition: opacity var(--speed);

  &.prev {
    left: 0;
  }

  &.next {
    right: 0;
  }

  .icon {
    box-sizing: content-box;
    width: var(--size-4);
    height: var(--size-4);
    padding: var(--size-0);
    border-radius: 100%;
    background: var(--semi);
  }
}

/*
 * Pointer devices reveal the controls on hover. Touch devices have no hover
 * state, so keep them faintly visible there and let the tap do the work.
 */
@media (hover: hover) {
  .cyclable:hover .cycle {
    opacity: 0.6;
  }

  .cyclable .cycle:--highlight {
    opacity: 1;
  }
}

@media (hover: none) {
  .cyclable .cycle {
    opacity: 0.45;
  }
}
</style>
