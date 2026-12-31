/* ToolkitW3B2 — L3akIX Edition — query catalogue.
   Starting points for LeakIX's search syntax (field:value, quoted phrases, AND/OR, + required, - excluded).
   Fields are the ones LeakIX documents on its result objects: ip, port, type, time, date, plugin,
   network.organization_name, network.asn, geoip.country_name/region/city, credentials, software.name/version/os,
   hostname, certificate.cn/domains/jarm, scheme, dataset.rows/size/databases/infected.
   Plugin ids marked (verified) come from LeakIX's public l9plugins repository; the rest are field-based
   starting queries to refine in Search — always check a few hits before trusting a catalogue number. */
(function () {
  "use strict";
  window.L9_CATALOG = [
    { cat: "Databases left open", items: [
      { n: "MongoDB — open instance", q: 'plugin:"mongo_open"', note: "verified plugin id" },
      { n: "MongoDB — contents listable", q: 'plugin:"mongo_explore"', note: "lists databases & sizes" },
      { n: "MySQL — open / default creds", q: 'plugin:"mysql_open"', note: "verified plugin id" },
      { n: "MySQL — contents listable", q: 'plugin:"mysql_explore"', note: "verified plugin id" },
      { n: "Elasticsearch by banner", q: 'software.name:"Elasticsearch"', note: "field-based, refine with +port" },
      { n: "Redis by banner", q: 'software.name:"Redis"', note: "field-based" },
      { n: "CouchDB by banner", q: 'software.name:"CouchDB"', note: "field-based" }
    ] },
    { cat: "Secrets & config exposure", items: [
      { n: ".env files", q: 'plugin:"dotenv_http"', note: "verified plugin id" },
      { n: "config.json files", q: 'plugin:"configjson_http"', note: "verified plugin id" },
      { n: "Exposed .git/config", q: 'plugin:"gitconfig_http"', note: "verified plugin id — leaks repo remotes" },
      { n: "Apache mod_status pages", q: 'plugin:"apachestatus_http"', note: "verified plugin id — live request list" }
    ] },
    { cat: "Dev / BI / ops tools", items: [
      { n: "Metabase (CVE-2021-41277)", q: 'plugin:"metabase_http"', note: "verified plugin id" },
      { n: "Jenkins by banner", q: 'software.name:"Jenkins"', note: "field-based" },
      { n: "Grafana by banner", q: 'software.name:"Grafana"', note: "field-based" },
      { n: "Docker API by banner", q: 'software.name:"Docker"', note: "field-based" }
    ] },
    { cat: "Remote access", items: [
      { n: "RDP endpoints", q: 'scheme:"rdp"', note: "field-based, check scheme values in your results first" },
      { n: "VNC endpoints", q: 'scheme:"vnc"', note: "field-based" },
      { n: "Telnet endpoints", q: 'scheme:"telnet"', note: "field-based" }
    ] },
    { cat: "By geography / network", items: [
      { n: "Scope to a country", q: 'geoip.country_name:"France"', note: "swap the country" },
      { n: "Scope to an organization / ASN", q: 'network.organization_name:"OVH"', note: "swap the org" },
      { n: "Infected datasets (ransom notes etc.)", q: 'dataset.infected:true', note: "field-based" }
    ] }
  ];
  /** Combine a catalogue query with an optional target scope (ip/hostname/domain). */
  window.L9_scopedQuery = function (q, target) {
    if (!target) return q;
    var t = target.trim();
    var scope = /^[0-9a-fA-F:.]+$/.test(t) ? 'ip:"' + t + '"' : 'certificate.domains:"' + t + '"';
    return "+" + scope + " +" + q;
  };
})();
