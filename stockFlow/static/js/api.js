/* Switch this adapter only after implementing authenticated server endpoints. */
window.StockAPI = (() => {
  const mode = 'mock';
  const routes={'delete-product':['DELETE','/api/products/'],'restore-product':['POST','/api/products/'],snapshot:['GET','/api/workspace/'],product:['POST','/api/products/'],adjust:['POST','/api/inventory/adjustments/'],order:['POST','/api/orders/'],status:['PATCH','/api/orders/'],profile:['PATCH','/api/profile/'],preferences:['PATCH','/api/preferences/']};
  function csrfToken(){return document.querySelector('[name=csrfmiddlewaretoken]')?.value || decodeURIComponent(document.cookie.split('; ').find(c=>c.startsWith('csrftoken='))?.split('=')[1]||'');}
  function ajax({url,method='GET',data}) {
    const target=new URL(url,window.location.origin);
    if(target.origin!==window.location.origin)return $.Deferred().reject({message:'Only same-origin API requests are allowed.'}).promise();
    return $.ajax({url:target.pathname+target.search,method,contentType:'application/json',dataType:'json',data:data===undefined?undefined:JSON.stringify(data),timeout:15000,headers:!['GET','HEAD','OPTIONS'].includes(method)?{'X-CSRFToken':csrfToken()}: {}}).then(v=>v,xhr=>$.Deferred().reject({message:xhr.responseJSON?.detail||'Request failed. Please try again.'}).promise());
  }
  return {request(action,data){if(mode==='mock')return MockAPI.request(action,data);const route=routes[action];if(!route)return $.Deferred().reject({message:'API route is not configured.'}).promise();let [method,url]=route;if(action==='product'&&data?.id){method='PATCH';url+=data.id+'/';}if(action==='status')url+=data.id+'/status/';if(action==='delete-product')url+=data.id+'/';if(action==='restore-product')url+=data.id+'/restore/';return ajax({url,method,data});},ajax};
})();
