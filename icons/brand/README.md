# EnglishFlow brand assets

The approved cap, tassel and two waves are represented by editable SVG contours. The wordmark is outlined, so rendering does not depend on installed fonts. Each horizontal, vertical and mark-only asset has a transparent light- and dark-theme variant. The raster square is intentionally opaque; the maskable square has a smaller centered mark inside the safe area.

Generate vectors with `python3 scripts/brand/build-englishflow-brand.py`, then assets with `node scripts/brand/render-englishflow-brand.cjs` using the existing playground dependencies under `words-src/node_modules`. Set `EF_BRAND_EXPORT` to also render the review sheet and standalone PNG wordmarks. Use the SVGs for app UI, not the editorial image `icons/study-books-3d.png`.

The browser favicon is published as SVG, PNG fallbacks and root ICO with 16/32/48 px entries. The Apple Touch Icon is 180 px; PWA files are 192, 512 and maskable 512 px, and the 1024 px master is provided. The manifest start URL and scope stay unchanged to preserve the installed app identity. Paths and cache version change to avoid stale assets on new loads. iOS controls when it refreshes an icon already on its Home Screen. Do not remove the existing installed app as a cache-clearing step without first protecting local progress.

The social preview is configured to use the established EnglishFlow public URL after publication. This candidate is local and must not be published before approval.
