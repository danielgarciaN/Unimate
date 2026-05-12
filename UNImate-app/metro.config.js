const { getDefaultConfig } = require("@expo/metro-config");
const exclusionList = require("metro-config/src/defaults/exclusionList");

const defaultConfig = getDefaultConfig(__dirname);

// Adding 'cjs' to sourceExts if not already included
if (!defaultConfig.resolver.sourceExts.includes("cjs")) {
  defaultConfig.resolver.sourceExts.push("cjs");
}

// Define patterns to exclude from file watching
const excludedPatterns = [/node_modules\/.*\/node_modules\//];

defaultConfig.resolver.blacklistRE = exclusionList(excludedPatterns);

module.exports = defaultConfig;
