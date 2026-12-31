const main = (config) => {
  // ================================================================
  // FlClash / Mihomo Perfect-Rules v1.0
  //
  // Architecture:
  //
  //   Airport Subscription
  //          ↓
  //   Preserve Airport Basic Groups
  //          ↓
  //   Dynamic Region Groups
  //          ↓
  //   Perfect-Rules Service Groups
  //          ↓
  //   Remote Rule Providers
  //
  // ================================================================
  // ================================================================
  // 1. Basic configuration
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  // IPv6 enabled: CN-SS-V6 node server is AAAA-only (same as iOS variant).
  config["ipv6"] = true;
  config["allow-lan"] = false;
  config["find-process-mode"] = "strict"; // [优化] 无进程规则时降低开销
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;
  config["disable-keep-alive"] = false;
  // ================================================================
  // 2. Profile
  // ================================================================
  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };
  // ================================================================
  // 3. DNS
  // ================================================================
  config["dns"] = {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "prefer-h3": false,
    "ipv6": true,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16", // [优化] 与TUN地址段分离
    "fake-ip-filter": [
      "+.lan",
      "+.local",
      "+.localhost",
      "+.home.arpa",
      "+.ts.net",
      "time.*.com",
      "time.*.gov",
      "pool.ntp.org",
      "+.push.apple.com",
      "mesu.apple.com",
      "swscan.apple.com",
      "captive.apple.com",
      "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com",
      "www.msftconnecttest.com",
      "www.msftncsi.com"
    ],
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    "nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "nameserver-policy": {
      "geosite:cn": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],
      "geosite:private": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],
      "geolocation-!cn": [
        "https://cloudflare-dns.com/dns-query",
        "https://dns.google/dns-query"
      ]
    },
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    // [优化] 移除fallback,统一走nameserver-policy,减少额外查询
  };
  // ================================================================
  // 4. TUN
  // ================================================================
  config["tun"] = {
    "enable": true,
    "device": "FlClash",
    "stack": "gvisor",
    "dns-hijack": [
      "0.0.0.0:53"
    ],
    "auto-route": true,
    "auto-detect-interface": true, // [优化] 换网络自动更新出口接口
    "strict-route": true,
    "mtu": 1400, // [优化] 1280过保守,1400兼顾分片与吞吐
    "inet4-address": [
      "172.19.0.1/30"
    ],
    "auto-redirect": false,
    "disable-icmp-forwarding": true
  };
  // ================================================================
  // 5. Sniffer
  // ================================================================
  config["sniffer"] = {
    "enable": true,
    "parse-pure-ip": true,
    "force-dns-mapping": true,
    "override-destination": true,
    "sniff": {
      "HTTP": {
        "ports": [
          80,
          "8080-8880"
        ]
      },
      "TLS": {
        "ports": [
          443,
          8443
        ]
      },
      "QUIC": {
        "ports": [
          443,
          8443
        ]
      }
    },
    "skip-domain": [
      "+.push.apple.com",
      "+.mijia.cloud"
    ]
  };
  // ================================================================
  // 6. NTP
  // ================================================================
  config["ntp"] = {
    "enable": true,
    "write-to-system": false,
    "server": "time.apple.com",
    "port": 123,
    "interval": 30
  };
  // ================================================================
  // 7. Original airport proxies
  // ================================================================
  const originalProxies = Array.isArray(config["proxies"])
    ? config["proxies"]
    : [];
  const proxyNames = [];
  originalProxies.forEach((proxy) => {
    if (proxy && proxy.name) {
      proxyNames.push(proxy.name);
    }
  });
  // ================================================================
  // 8. Original airport proxy groups
  // ================================================================
  const originalGroups = Array.isArray(config["proxy-groups"])
    ? config["proxy-groups"]
    : [];
  // ================================================================
  // 9. Perfect-Rules icon CDN
  // ================================================================
  const iconBaseURL =
    "https://cdn.jsdelivr.net/gh/liudeliang2001/Perfect-Rules@main/Clash/icons/";
  const groupIcons = {
    "一键代理": "Proxy.png",
    "国内直连": "China.png",
    "AI": "AI.png",
    "YouTube": "YouTube.png",
    "Twitter": "Twitter.png", // PNG图标,各客户端通用
    "Google": "Google.png",
    "GitHub": "GitHub.png",
    "网络检测": "Network-test.png",
    "Netflix": "Netflix.png",
    "Spotify": "Spotify.png",
    "Steam": "Steam.png",
    "Telegram": "Telegram.png",
    "TikTok": "TikTok.png",
    "Apple": "Apple.png",
    "Microsoft": "Microsoft.png",
    "香港": "Hong_Kong.png",
    "台湾": "Taiwan.png",
    "日本": "Japan.png",
    "新加坡": "Singapore.png",
    "韩国": "Korea.png",
    "美国": "United_States.png",
    "加拿大": "Other.png",
    "英国": "Other.png",
    "其他地区": "Other.png"
  };
  function getGroupIcon(name) {
    if (!groupIcons[name]) {
      return undefined;
    }
    return groupIcons[name].startsWith("http") ? groupIcons[name] : iconBaseURL + groupIcons[name]; // [新增] 支持完整URL图标
  }
  // ================================================================
  // 10. Managed groups
  // ================================================================
  const managedGroups = {
    "一键代理": true,
    "国内直连": true,
    "AI": true,
    "YouTube": true,
    "Twitter": true, // [新增]
    "Google": true,
    "GitHub": true,
    "网络检测": true,
    "Netflix": true,
    "Spotify": true,
    "Steam": true,
    "Telegram": true,
    "TikTok": true,
    "Apple": true,
    "Microsoft": true,
    "香港": true,
    "台湾": true,
    "日本": true,
    "新加坡": true,
    "韩国": true,
    "美国": true,
    "加拿大": true,
    "英国": true,
    "其他地区": true
  };
  // ================================================================
  // 11. Built-in targets
  // ================================================================
  const builtinTargets = {
    "DIRECT": true,
    "REJECT": true,
    "REJECT-DROP": true,
    "PASS": true,
    "COMPATIBLE": true,
    "GLOBAL": true
  };
  // ================================================================
  // 12. Business group detection
  // ================================================================
  function isBusinessGroupName(name) {
    if (!name) {
      return false;
    }
    const text = String(name);
    const patterns = [
      /ai/i,
      /openai/i,
      /chatgpt/i,
      /claude/i,
      /gemini/i,
      /netflix/i,
      /disney/i,
      /disney\+/i,
      /youtube/i,
      /google/i,
      /github/i,
      /spotify/i,
      /steam/i,
      /tiktok/i,
      /telegram/i,
      /twitter/i,
      /x\.com/i,
      /facebook/i,
      /instagram/i,
      /流媒体/i,
      /媒体/i,
      /影音/i,
      /视频/i,
      /游戏/i,
      /游戏专用/i,
      /机场专用/i,
      /节点分流/i
    ];
    for (let i = 0; i < patterns.length; i++) {
      if (patterns[i].test(text)) {
        return true;
      }
    }
    return false;
  }
  // ================================================================
  // 13. Auto-select detection
  // ================================================================
  function isAutoSelectGroup(name) {
    if (!name) {
      return false;
    }
    return (
      /自动选择/i.test(name) ||
      /auto[\s_-]*select/i.test(name) ||
      /auto[\s_-]*test/i.test(name) ||
      /测速/i.test(name)
    );
  }
  // ================================================================
  // 14. Failover detection
  // ================================================================
  function isFailoverGroup(name) {
    if (!name) {
      return false;
    }
    return (
      /故障转移/i.test(name) ||
      /failover/i.test(name) ||
      /fallback/i.test(name)
    );
  }
  // ================================================================
  // 15. All-node detection
  // ================================================================
  function isAllNodeName(name) {
    if (!name) {
      return false;
    }
    return (
      /全部节点/i.test(name) ||
      /所有节点/i.test(name) ||
      /全部/i.test(name) ||
      /all[\s_-]*nodes?/i.test(name) ||
      /all[\s_-]*proxies?/i.test(name)
    );
  }
  function getProxyComposition(group) {
    const result = {
      total: 0,
      actualNodes: 0,
      groups: 0,
      builtin: 0,
      unknown: 0
    };
    if (
      !group ||
      !Array.isArray(group.proxies)
    ) {
      return result;
    }
    result.total = group.proxies.length;
    group.proxies.forEach((item) => {
      if (!item) {
        return;
      }
      // Actual proxy node
      if (proxyNames.indexOf(item) !== -1) {
        result.actualNodes++;
        return;
      }
      // Built-in target
      if (builtinTargets[item]) {
        result.builtin++;
        return;
      }
      // Another proxy group
      const referencedGroup = originalGroups.some((g) => {
        return (
          g &&
          g.name === item
        );
      });
      if (referencedGroup) {
        result.groups++;
        return;
      }
      result.unknown++;
    });
    return result;
  }
  function isAllNodesGroup(group) {
    if (!group || !group.name) {
      return false;
    }
    const name = String(group.name);
    // Explicit all-node name
    if (isAllNodeName(name)) {
      return true;
    }
    // Business groups are never treated as all-node groups
    if (isBusinessGroupName(name)) {
      return false;
    }
    const composition =
      getProxyComposition(group);
    if (composition.total === 0) {
      return false;
    }
    // At least two actual nodes
    if (composition.actualNodes < 2) {
      return false;
    }
    // Actual nodes must represent a meaningful portion
    const ratio =
      composition.actualNodes /
      composition.total;
    if (ratio < 0.3) {
      return false;
    }
    // Groups containing other groups
    if (composition.groups > 0) {
      if (composition.actualNodes >= 5) {
        return true;
      }
      return false;
    }
    return true;
  }
  // ================================================================
  // 16. Preserve airport basic groups
  // ================================================================
  const preservedGroups = [];
  originalGroups.forEach((group) => {
    if (!group || !group.name) {
      return;
    }
    if (managedGroups[group.name]) {
      return;
    }
    const isBasic =
      isAutoSelectGroup(group.name) ||
      isFailoverGroup(group.name) ||
      isAllNodesGroup(group);
    if (!isBasic) {
      return;
    }
    const copied =
      JSON.parse(JSON.stringify(group));
    // Keep airport group visible.
    delete copied["hidden"];
    preservedGroups.push(copied);
  });
  // ================================================================
  // 17. Convert airport Auto-Select groups to URL-Test
  // ================================================================
  preservedGroups.forEach((group) => {
    if (!group || !group.name) {
      return;
    }
    if (!isAutoSelectGroup(group.name)) {
      return;
    }
    group.type = "url-test";
    group.proxies = originalProxies
      .filter((proxy) => {
        if (!proxy || !proxy.name) return false;
        if (proxy.name === "Tailscale-Home" || /^CN-SS-/i.test(String(proxy.name))) return false;
        if (String(proxy.type || "").toLowerCase() === "naive" || /naive/i.test(String(proxy.name))) return false;
        return true;
      })
      .map((proxy) => proxy.name);
    group.url =
      "http://www.gstatic.com/generate_204";
    group.interval = 300;
    group.timeout = 5000;
    group.tolerance = 50;
    group.lazy = true;
    group["max-failed-times"] = 3;
    group["expected-status"] = 204;
    delete group["disable-udp"];
    delete group["strategy"];
  });
  // ================================================================
  // 18. Remove managed groups from preserved groups
  // ================================================================
  const finalPreservedGroups = [];
  preservedGroups.forEach((group) => {
    if (
      group &&
      group.name &&
      !managedGroups[group.name]
    ) {
      finalPreservedGroups.push(group);
    }
  });
  // ================================================================
  // 19. Remote Rule Provider base URL
  // ================================================================
  const ruleBaseURL =
    "https://cdn.jsdelivr.net/gh/liudeliang2001/Perfect-Rules@main/Clash/rules/";
  // ================================================================
  // 20. Rule Provider factory
  // ================================================================
  function createRuleProvider(filename) {
    return {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "url": ruleBaseURL + filename,
      "path": "./rules/" + filename,
      "interval": 86400
    };
  }
  // ================================================================
  // 21. Remote Rule Providers
  // ================================================================
  config["rule-providers"] = {
    "AI":
      createRuleProvider("ai.yaml"),
    "YouTube":
      createRuleProvider("youtube.yaml"),
    "Google":
      createRuleProvider("google.yaml"),
    "GitHub":
      createRuleProvider("github.yaml"),
    "Netflix":
      createRuleProvider("netflix.yaml"),
    "Spotify":
      createRuleProvider("spotify.yaml"),
    "Steam":
      createRuleProvider("steam.yaml"),
    "Telegram":
      createRuleProvider("telegram.yaml"),
    "TikTok":
      createRuleProvider("tiktok.yaml"),
    "Apple":
      createRuleProvider("apple.yaml"),
    "Microsoft":
      createRuleProvider("microsoft.yaml"),
    "NetworkTest":
      createRuleProvider("network-test.yaml"),
    "Ads": // [新增] 广告拦截规则源
      createRuleProvider("ads.yaml"),
    "Twitter": // [新增] Twitter规则源(自有仓库)
      createRuleProvider("twitter.yaml")
  };
  // ================================================================
  // 22. Region detection
  // ================================================================
  const regionPatterns = {
    "香港": [
      /香港/i,
      /\bHK\b/i,
      /HKG/i,
      /Hong\s*Kong/i,
      /HongKong/i
    ],
    "台湾": [
      /台湾/i,
      /台灣/i,
      /\bTW\b/i,
      /TPE/i,
      /KHH/i,
      /TSA/i,
      /Taiwan/i,
      /Taipei/i
    ],
    "日本": [
      /日本/i,
      /\bJP\b/i,
      /NRT/i,
      /HND/i,
      /KIX/i,
      /CTS/i,
      /FUK/i,
      /Japan/i,
      /Tokyo/i,
      /Osaka/i
    ],
    "新加坡": [
      /新加坡/i,
      /\bSG\b/i,
      /\bSIN\b/i,
      /XSP/i,
      /Singapore/i
    ],
    "韩国": [
      /韩国/i,
      /韓國/i,
      /\bKR\b/i,
      /ICN/i,
      /GMP/i,
      /PUS/i,
      /Korea/i,
      /Seoul/i
    ],
    "美国": [
      /美国/i,
      /\bUS\b/i,
      /\bUSA\b/i,
      /LAX/i,
      /SFO/i,
      /JFK/i,
      /SJC/i,
      /United\s*States/i,
      /Los\s*Angeles/i,
      /San\s*Jose/i,
      /New\s*York/i
    ],
    "加拿大": [
      /加拿大/i,
      /Canada/i,
      /Toronto/i,
      /Vancouver/i,
      /Montreal/i
    ],
    "英国": [
      /英国/i,
      /\bUK\b/i,
      /United\s*Kingdom/i,
      /England/i,
      /London/i,
      /Manchester/i
    ]
  };
  function detectRegion(proxyName) {
    for (const region in regionPatterns) {
      if (
        !Object.prototype.hasOwnProperty.call(
          regionPatterns,
          region
        )
      ) {
        continue;
      }
      const patterns =
        regionPatterns[region];
      for (let i = 0; i < patterns.length; i++) {
        if (patterns[i].test(proxyName)) {
          return region;
        }
      }
    }
    return "其他地区";
  }
  // ================================================================
  // 23. Build region node lists
  // ================================================================
  const regionNodes = {
    "香港": [],
    "台湾": [],
    "日本": [],
    "新加坡": [],
    "韩国": [],
    "美国": [],
    "加拿大": [],
    "英国": [],
    "其他地区": []
  };
  const usVpsNodes = [];
  const naiveNodes = [];
  originalProxies.forEach((proxy) => {
    if (!proxy || !proxy.name) {
      return;
    }
    if (proxy.name === "Tailscale-Home" || /^CN-SS-/i.test(String(proxy.name))) {
      return; // only appears in Homelab group
    }
    if (String(proxy.type || "").toLowerCase() === "naive" || /naive/i.test(String(proxy.name))) {
      naiveNodes.push(proxy.name); // Naive: 美国VPS group only, never region groups
      return;
    }
    if (/US-VPS/i.test(String(proxy.name))) {
      usVpsNodes.push(proxy.name);
      return;
    }
    const region =
      detectRegion(String(proxy.name));
    regionNodes[region].push(
      proxy.name
    );
  });
  // ================================================================
  // 24. Region order
  // ================================================================
  const regionOrder = [
    "香港",
    "台湾",
    "日本",
    "新加坡",
    "韩国",
    "美国",
    "加拿大",
    "英国",
    "其他地区"
  ];
  // ================================================================
  // 25. Create region URL-Test groups
  // ================================================================
  const regionGroups = [];
  regionOrder.forEach((region) => {
    const nodes =
      regionNodes[region];
    if (
      !nodes ||
      nodes.length === 0
    ) {
      return;
    }
    const group = {
      "name": region,
      "type": "url-test",
      "proxies": nodes,
      "url":
        "http://www.gstatic.com/generate_204",
      "interval": 300,
      "timeout": 5000,
      "tolerance": 50,
      "lazy": true,
      "max-failed-times": 3,
      "expected-status": 204
    };
    const icon =
      getGroupIcon(region);
    if (icon) {
      group["icon"] = icon;
    }
    regionGroups.push(group);
  });
  if (usVpsNodes.length + naiveNodes.length > 0) {
    const usVpsGroup = {
      "name": "美国VPS",
      "type": "url-test",
      "proxies": naiveNodes.concat(usVpsNodes),
      "url":
        "http://www.gstatic.com/generate_204",
      "interval": 180,
      "timeout": 5000,
      "tolerance": 50,
      "lazy": true,
      "max-failed-times": 3,
      "expected-status": 204
    };
    const usVpsIcon = getGroupIcon("美国");
    if (usVpsIcon) {
      usVpsGroup["icon"] = usVpsIcon;
    }
    const usIndex = regionGroups.findIndex((g) => g.name === "美国");
    if (usIndex >= 0) {
      regionGroups.splice(usIndex + 1, 0, usVpsGroup);
    } else {
      regionGroups.push(usVpsGroup);
    }
  }
  const availableRegions =
    regionGroups.map((group) => {
      return group.name;
    });
  // ================================================================
  // 26. Domestic Direct
  // ================================================================
  const domesticDirectGroup = {
    "name": "国内直连",
    "type": "select",
    "proxies": [
      "DIRECT"
    ]
  };
  const domesticIcon =
    getGroupIcon("国内直连");
  if (domesticIcon) {
    domesticDirectGroup["icon"] =
      domesticIcon;
  }
  // ================================================================
  // 27. One-click Proxy
  // ================================================================
  const mainSelector = {
    "name": "一键代理",
    "type": "select",
    "proxies":
      availableRegions.concat([
        "国内直连"
      ])
  };
  const mainIcon =
    getGroupIcon("一键代理");
  if (mainIcon) {
    mainSelector["icon"] =
      mainIcon;
  }
  // ================================================================
  // 28. Service groups
  // ================================================================
  function createBusinessGroup(name, directFirst) { // [优化] 支持直连优先
    const group = {
      "name": name,
      "type": "select",
      "proxies": directFirst
        ? ["国内直连"].concat(availableRegions)
        : availableRegions.concat(["国内直连"])
    };
    const icon =
      getGroupIcon(name);
    if (icon) {
      group["icon"] = icon;
    }
    return group;
  }
  // AI group: 美国VPS first (stable exit IP for Muse/Meta,
  // server-side WARP egress), then 美国/日本/新加坡 as fallback.
  const aiGroup = createBusinessGroup("AI");
  aiGroup.proxies = ["美国VPS", "美国", "日本", "新加坡"]
    .filter((name) => availableRegions.includes(name));
    const businessGroups = [
    aiGroup,
    createBusinessGroup("YouTube"),
    createBusinessGroup("Twitter"), // [新增] 参照YouTube
    createBusinessGroup("Google"),
    createBusinessGroup("GitHub"),
    createBusinessGroup("Netflix"),
    createBusinessGroup("Spotify"),
    createBusinessGroup("Steam"),
    createBusinessGroup("Telegram"),
    createBusinessGroup("TikTok"),
    createBusinessGroup("Apple", true), // [优化] 国内Apple服务直连优先
    createBusinessGroup("Microsoft", true), // [优化] 国内Microsoft服务直连优先
    createBusinessGroup("网络检测")
  ];
  // ================================================================
  // 29. Final proxy-group architecture
  //
  //   Airport basic groups
  //          ↓
  //   Perfect-Rules service groups
  //          ↓
  //   Perfect-Rules region groups
  //          ↓
  //   Domestic Direct
  //          ↓
  //   One-click Proxy
  //
  // ================================================================
  config["proxy-groups"] =
    finalPreservedGroups
      .concat(businessGroups)
      .concat(regionGroups)
      .concat([
        domesticDirectGroup,
        mainSelector
      ]);
  // ================================================================
  // 30. Routing rules
  //
  // Rule Provider order:
  //
  // NetworkTest
  // AI
  // YouTube
  // Google
  // GitHub
  // Netflix
  // Spotify
  // Steam
  // Telegram
  // TikTok
  // Apple
  // Microsoft
  // Private
  // China
  // MATCH
  //
  // YouTube MUST be before Google.
  //
  // ================================================================
  config["rules"] = [
    // --------------------------------------------------------------
    // Private / LAN
    // --------------------------------------------------------------
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,local,DIRECT",
    "DOMAIN-SUFFIX,localhost,DIRECT",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    // --------------------------------------------------------------
    // Network Test
    // --------------------------------------------------------------
    "DOMAIN-SUFFIX,liudl.top,DIRECT",
    "DOMAIN-SUFFIX,liudl.ccwu.cc,DIRECT",
    "DOMAIN-SUFFIX,clcf.ccwu.cc,DIRECT",
    "DOMAIN-SUFFIX,clcf.loc.cc,DIRECT",
    "DOMAIN-SUFFIX,cfs.kdns.fr,DIRECT",
    "DOMAIN-SUFFIX,emcf.ccwu.cc,DIRECT",
    "DOMAIN-SUFFIX,liudl.de5.net,DIRECT",
    "RULE-SET,Ads,REJECT", // [新增] 广告直接拦截,不建策略组
    "RULE-SET,NetworkTest,网络检测",
    // --------------------------------------------------------------
    // AI
    // --------------------------------------------------------------
    // [优化] Muse/Meta域名显式走AI组,服务端再经WARP出口
    "DOMAIN-SUFFIX,muse.ai,AI",
    "DOMAIN-SUFFIX,meta.ai,AI",
    "DOMAIN-SUFFIX,meta.com,AI",
    "DOMAIN-SUFFIX,facebook.com,AI",
    "DOMAIN,gemini.google.com,AI", // [新增] Gemini本体走AI组
    "DOMAIN,aistudio.google.com,AI", // [新增] AI Studio
    "DOMAIN,generativelanguage.googleapis.com,AI", // [新增] Gemini API
    "DOMAIN-SUFFIX,deepmind.google,AI", // [新增] DeepMind
    "DOMAIN,copilot.microsoft.com,AI", // [新增] Copilot网页版
    "DOMAIN-SUFFIX,copilot.com,AI", // [新增] Copilot
    "DOMAIN,edgeservices.bing.com,AI", // [新增] Edge Copilot服务
    "DOMAIN,sydney.bing.com,AI", // [新增] Copilot聊天后端
    "DOMAIN-SUFFIX,m365copilotapp.svc.cloud.microsoft,AI", // [新增] M365 Copilot应用服务
    "DOMAIN,copilot.cloud.microsoft,AI", // [新增] Copilot云服务
    "RULE-SET,AI,AI",
    // --------------------------------------------------------------
    // YouTube
    // --------------------------------------------------------------
    "RULE-SET,YouTube,YouTube",
    "RULE-SET,Twitter,Twitter", // [新增] 自有仓库twitter.yaml
    // --------------------------------------------------------------
    // Google
    // --------------------------------------------------------------
    "RULE-SET,Google,Google",
    // --------------------------------------------------------------
    // GitHub
    // --------------------------------------------------------------
    "RULE-SET,GitHub,GitHub",
    // --------------------------------------------------------------
    // Netflix
    // --------------------------------------------------------------
    "RULE-SET,Netflix,Netflix",
    // --------------------------------------------------------------
    // Spotify
    // --------------------------------------------------------------
    "RULE-SET,Spotify,Spotify",
    // --------------------------------------------------------------
    // Steam
    // --------------------------------------------------------------
    "RULE-SET,Steam,Steam",
    // --------------------------------------------------------------
    // Telegram
    // --------------------------------------------------------------
    "RULE-SET,Telegram,Telegram",
    // --------------------------------------------------------------
    // TikTok
    // --------------------------------------------------------------
    "RULE-SET,TikTok,TikTok",
    // --------------------------------------------------------------
    // Apple
    // --------------------------------------------------------------
    "GEOSITE,apple@cn,DIRECT", // [优化] Apple国内域名直连
    "RULE-SET,Apple,Apple",
    // --------------------------------------------------------------
    // Microsoft
    // --------------------------------------------------------------
    "GEOSITE,microsoft@cn,DIRECT", // [优化] Microsoft国内域名直连
    "RULE-SET,Microsoft,Microsoft",
    // --------------------------------------------------------------
    // Private
    // --------------------------------------------------------------
    "GEOIP,private,国内直连,no-resolve",
    // --------------------------------------------------------------
    // China
    // --------------------------------------------------------------
    "GEOSITE,cn,国内直连",
    "GEOIP,cn,国内直连,no-resolve",
    // --------------------------------------------------------------
    // Final
    // --------------------------------------------------------------
    "MATCH,一键代理"
  ];
  // ================================================================
  // 30.5 Homelab group for a manually added Tailscale node.
  // Add the node in the app itself (name it "Tailscale-Home", fill the
  // auth-key there once); this script only wires group + rules when
  // that node exists, so script updates never touch the key.
  // ================================================================
  const homelabNodes = (config["proxies"] || [])
    .map((p) => p && p.name)
    .filter((name) => name === "Tailscale-Home" || /^CN-SS-/i.test(String(name)));
  if (homelabNodes.length > 0) {
    config["proxy-groups"] = config["proxy-groups"] || [];
    if (!config["proxy-groups"].some((g) => g.name === "Homelab")) {
      config["proxy-groups"].unshift({
        name: "Homelab",
        type: "select",
        icon: "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Server.png",
        proxies: homelabNodes
      });
    }
    config["rules"] = config["rules"] || [];
    config["rules"].unshift(
      "DOMAIN-SUFFIX,ts.net,Homelab",
      "IP-CIDR,192.168.88.0/24,Homelab,no-resolve",
      "IP-CIDR,100.64.0.0/10,Homelab,no-resolve"
    );
  }
  // ================================================================
  // 31. Return generated config
  // ================================================================
  return config;
};
