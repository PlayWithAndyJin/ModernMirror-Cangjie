#!/usr/bin/env bash
set -euo pipefail

# 构建 openHiTLS 静态库。
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEPS="$ROOT/.deps"
SRC="${OPENHITLS_SRC_DIR:-$DEPS/hitls-src}"
OUT="$DEPS/hitls"
REPO="${OPENHITLS_REPO:-https://gitcode.com/openHiTLS/openHiTLS.git}"
VERSION="${OPENHITLS_VERSION:-openhitls-0.3.3}"
BUILD="$SRC/build"
STAMP="$OUT/.version"

if [ -f "$OUT/lib/libhitls.a" ] && [ -d "$OUT/include/crypto" ] \
    && [ "$(cat "$STAMP" 2>/dev/null || true)" = "$VERSION" ]; then
  echo "openHiTLS $VERSION 已就绪 跳过构建"
  exit 0
fi

mkdir -p "$DEPS"

if [ -d "$SRC/.git" ] && [ -z "${OPENHITLS_SRC_DIR:-}" ]; then
  CURRENT="$(git -C "$SRC" describe --tags --exact-match 2>/dev/null || true)"
  if [ "$CURRENT" != "$VERSION" ]; then
    echo "切换 openHiTLS 源码到 $VERSION"
    rm -rf "$SRC"
  fi
fi

if [ ! -d "$SRC/.git" ]; then
  if [ -d "$SRC" ] && [ -n "$(ls -A "$SRC" 2>/dev/null)" ]; then
    echo "使用本地 openHiTLS 源码 $SRC"
  else
    rm -rf "$SRC"
    echo "克隆 openHiTLS $VERSION 从 $REPO"
    if ! git clone --depth 1 --branch "$VERSION" --recurse-submodules --shallow-submodules "$REPO" "$SRC"; then
      echo "主仓库不可达 改用 GitHub 镜像" >&2
      rm -rf "$SRC"
      git clone --depth 1 --branch "$VERSION" --recurse-submodules --shallow-submodules https://github.com/openHiTLS/openHiTLS.git "$SRC"
    fi
  fi
fi

JOBS="$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 4)"
cmake -S "$SRC" -B "$BUILD" -DCMAKE_BUILD_TYPE=Release \
  -DHITLS_BUNDLE_LIB=ON \
  -DHITLS_BUILD_SHARED=OFF \
  -DCMAKE_POSITION_INDEPENDENT_CODE=ON
cmake --build "$BUILD" -j "$JOBS"

mkdir -p "$OUT/lib"
rm -rf "$OUT/include"
cp -R "$SRC/include" "$OUT/include"

if [ -f "$BUILD/libhitls.a" ]; then
  cp "$BUILD/libhitls.a" "$OUT/lib/libhitls.a"
else
  BUNDLE="$OUT/lib/libhitls.a"
  rm -f "$BUNDLE"
  MERGE="$(mktemp -d "${TMPDIR:-/tmp}/hitls-merge.XXXXXX")"
  IDX=0
  for lib in "$BUILD"/libhitls_*.a "$SRC"/platform/Secure_C/lib/libboundscheck.a; do
    [ -f "$lib" ] || continue
    mkdir -p "$MERGE/$IDX"
    (cd "$MERGE/$IDX" && ar x "$lib")
    IDX=$((IDX + 1))
  done
  OBJS=("$MERGE"/*/*.o)
  if [ "$IDX" -eq 0 ] || [ ! -e "${OBJS[0]}" ]; then
    rm -rf "$MERGE"
    echo "未找到 libhitls.a 构建失败" >&2
    exit 1
  fi
  if command -v libtool >/dev/null 2>&1; then
    libtool -static -o "$BUNDLE" "${OBJS[@]}"
  else
    ar rcs "$BUNDLE" "${OBJS[@]}"
  fi
  rm -rf "$MERGE"
fi

echo "$VERSION" > "$STAMP"
echo "openHiTLS $VERSION 构建完成 $OUT/lib/libhitls.a"
