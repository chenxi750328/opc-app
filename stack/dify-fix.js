// Dify 1.4.0 WSL browser fix — injected by nginx sub_filter
(function(){
  // Fix 1: Replace Docker hostname in data-api-prefix so browser can resolve it
  var body = document.body;
  if (body) {
    var apiPrefix = body.getAttribute('data-api-prefix');
    if (apiPrefix && apiPrefix.indexOf('dify-nginx') !== -1) {
      body.setAttribute('data-api-prefix', '/console/api');
    }
    var pubicApiPrefix = body.getAttribute('data-pubic-api-prefix');
    if (pubicApiPrefix && pubicApiPrefix.indexOf('dify-nginx') !== -1) {
      body.setAttribute('data-pubic-api-prefix', '/api');
    }
  }

  // Fix 2: Mock system-features API to bypass SSO/CORS/network issues
  var realFetch = window.fetch;
  window.fetch = function(input, init) {
    var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    if (url.indexOf('/system-features') !== -1) {
      return new Response(JSON.stringify({
        sso_enforced_for_signin: false,
        sso_enforced_for_signin_protocol: "",
        sso_enforced_for_web: false,
        sso_enforced_for_web_protocol: "",
        enable_web_sso_switch_component: false,
        enable_marketplace: true,
        max_plugin_package_size: 15728640,
        enable_email_code_login: false,
        enable_email_password_login: true,
        enable_social_oauth_login: false,
        is_allow_register: false,
        is_allow_create_workspace: false,
        is_email_setup: false,
        license: {status: "none", expired_at: ""}
      }), {
        status: 200,
        statusText: "OK",
        headers: {"Content-Type": "application/json"}
      });
    }
    return realFetch.call(this, input, init);
  };

  // Also override XMLHttpRequest for safety
  var RealXHR = window.XMLHttpRequest;
  window.XMLHttpRequest = function() {
    var xhr = new RealXHR();
    var origOpen = xhr.open;
    xhr.open = function(method, url) {
      if (url && url.indexOf('/system-features') !== -1) {
        var self = this;
        setTimeout(function() {
          Object.defineProperty(self, 'readyState', {value: 4});
          Object.defineProperty(self, 'status', {value: 200});
          Object.defineProperty(self, 'responseText', {value: JSON.stringify({
            sso_enforced_for_signin: false,
            sso_enforced_for_signin_protocol: "",
            sso_enforced_for_web: false,
            sso_enforced_for_web_protocol: "",
            enable_web_sso_switch_component: false,
            enable_marketplace: true,
            max_plugin_package_size: 15728640,
            enable_email_code_login: false,
            enable_email_password_login: true,
            enable_social_oauth_login: false,
            is_allow_register: false,
            is_allow_create_workspace: false,
            is_email_setup: false,
            license: {status: "none", expired_at: ""}
          })});
          if (self.onreadystatechange) self.onreadystatechange();
          if (self.onload) self.onload();
        }, 0);
        return;
      }
      return origOpen.apply(this, arguments);
    };
    return xhr;
  };
})();
