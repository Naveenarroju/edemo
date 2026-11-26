const fs = require('fs');
const path = require('path');
const { withGradleProperties } = require('expo/config-plugins');

function parseVersion(version) {
  const parts = version.split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length < 2 || parts.some(Number.isNaN)) {
    return null;
  }
  return parts;
}

function compareVersions(a, b) {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

function findLongPathAwareCmakeVersion() {
  const sdkRoot =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : null);
  if (!sdkRoot) {
    return null;
  }

  const cmakeDir = path.join(sdkRoot, 'cmake');
  if (!fs.existsSync(cmakeDir)) {
    return null;
  }

  const candidates = fs
    .readdirSync(cmakeDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({ name: entry.name, parsed: parseVersion(entry.name) }))
    .filter((entry) => entry.parsed && compareVersions(entry.parsed, [3, 23, 0]) >= 0)
    .sort((a, b) => compareVersions(b.parsed, a.parsed));

  return candidates[0]?.name ?? null;
}

function setGradleProperty(gradleProperties, key, value) {
  const existing = gradleProperties.find((item) => item.type === 'property' && item.key === key);
  if (existing) {
    existing.value = value;
  } else {
    gradleProperties.push({ type: 'property', key, value });
  }
}

/**
 * Configures Android CMake on Windows so Ninja does not fail on >260-char object paths
 * when ExpoRootProject raises CMAKE_OBJECT_PATH_MAX=1024 (AGP's default CMake 3.22.1
 * bundles Ninja 1.10 without longPathAware).
 */
module.exports = function withWindowsCmake(config) {
  if (process.platform !== 'win32') {
    return config;
  }

  return withGradleProperties(config, (modConfig) => {
    const cmakeVersion = findLongPathAwareCmakeVersion();
    if (cmakeVersion) {
      setGradleProperty(modConfig.modResults, 'android.cmakeVersion', cmakeVersion);
    } else {
      setGradleProperty(modConfig.modResults, 'expo.android.cmakeObjectPathMax', '0');
    }
    return modConfig;
  });
};
