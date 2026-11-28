/* Browser-only demo. Authoritative validation belongs on the future backend. */
window.MockAPI = (() => {
  const KEY = 'stockflow-demo-v1';
  const seed = () => {
    const catalog = [
      ['Wireless Headphones','SF-AUD-001','Electronics',2499,42,'headphones'],
      ['Everyday Backpack','SF-BAG-002','Accessories',1899,38,'backpack'],
      ['Ceramic Coffee Mug','SF-HOM-003','Home & Living',449,8,'cup-hot'],
      ['Classic Cotton T-shirt','SF-APP-004','Apparel',699,64,'person-standing'],
      ['Mechanical Keyboard','SF-ELC-005','Electronics',3499,5,'keyboard'],
      ['Stainless Steel Bottle','SF-HOM-006','Home & Living',799,24,'cup-straw'],
      ['Leather Card Wallet','SF-ACC-007','Accessories',999,6,'wallet2'],
      ['Desk Organizer','SF-OFF-008','Office',599,0,'grid-3x3-gap'],
      ['USB-C Hub','SF-ELC-009','Electronics',1599,31,'usb-drive'],
      ['Linen Notebook','SF-OFF-010','Office',299,76,'journal'],
      ['Canvas Tote Bag','SF-BAG-011','Accessories',499,9,'handbag'],
      ['Table Lamp','SF-HOM-012','Home & Living',1299,18,'lamp'],
      ['Yoga Mat','SF-FIT-013','Lifestyle',899,32,'bounding-box'],
      ['Portable Speaker','SF-AUD-014','Electronics',1799,27,'speaker'],
      ['Cotton Cushion','SF-HOM-015','Home & Living',549,44,'square'],
      ['Running Cap','SF-APP-016','Apparel',399,0,'sun']
    ];
    const products = catalog.map((a,i)=>({id:i+1,name:a[0],sku:a[1],category:a[2],price:a[3],quantity:a[4],icon:a[5],threshold:10,status:'Active',description:'Thoughtfully selected for everyday use. Part of the StockFlow essentials collection.'}));
    const names=['Aarav Sharma','Priya Patel','Rohan Mehta','Ananya Singh','Vikram Rao','Sneha Nair','Arjun Kumar','Meera Shah'];
    const orders=[];
    for(let i=0;i<42;i++) {
      const product=products[i%products.length], qty=(i%3)+1, date=new Date();
      date.setDate(date.getDate()-Math.floor(i*0.65)); date.setHours(9+i%9,15,0,0);
      const subtotal=product.price*qty, discount=subtotal>=2000?subtotal*.1:0, shipping=subtotal-discount<1000?50:0;
      const status=i<12?['Pending','Processing','Fulfilled','Pending','Processing','Fulfilled'][i%6]:(i%9===0?'Cancelled':'Fulfilled');
      orders.push({id:1042-i,customer:names[i%names.length],email:names[i%names.length].toLowerCase().replace(' ','.')+'@example.com',date:date.toISOString(),status,items:[{productId:product.id,name:product.name,sku:product.sku,price:product.price,quantity:qty}],subtotal,discount,shipping,total:subtotal-discount+shipping,history:[{status:'Pending',date:date.toISOString(),note:'Order created in demo workspace'},...(status==='Pending'?[]:[{status,date:date.toISOString(),note:'Sample order status'}])]});
    }
    return {products,orders,movements:[{id:1,productId:3,name:'Ceramic Coffee Mug',change:8,reason:'Opening balance',date:new Date().toISOString(),balance:8}],profile:{name:'Prem Kumar',email:'prem@example.com',role:'Manager'},preferences:{theme:'light',lowStock:true}};
  };
  let data;
  try { data=JSON.parse(localStorage.getItem(KEY)); if(!data?.products||!data?.orders) data=seed(); } catch(_) { data=seed(); }
  const copy=value=>JSON.parse(JSON.stringify(value));
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));}catch(_){throw Error('Browser storage is full or unavailable. Export your data or free space, then try again.');}};
  const number=(v,label,integer=false)=>{const n=Number(v);if(v===''||!Number.isFinite(n)||(integer&&!Number.isInteger(n)))throw Error(label+' must be a valid '+(integer?'whole number.':'number.'));return n;};
  const allowed=(action)=>{const role=data.profile.role;if(role==='Viewer'&&action!=='profile'&&action!=='preferences')throw Error('Viewer access is read-only. Switch demo role in Settings.');if(role==='Operator'&&['product','delete-product','restore-product','reset'].includes(action))throw Error('Only a Manager can manage the catalog or reset data.');};
  function run(action,payload={}) {
    if(action==='snapshot'){const snapshot=copy(data);snapshot.archivedProducts=snapshot.products.filter(p=>p.deleted);snapshot.products=snapshot.products.filter(p=>!p.deleted);return snapshot;}
    allowed(action);
    const before=copy(data);
    try {
      let result;
      if(action==='product') {
        const v={...payload,name:String(payload.name||'').trim(),sku:String(payload.sku||'').trim().toUpperCase()};
        if(!['Active','Inactive'].includes(v.status))throw Error('Select a valid product status.');
        if(!v.name||!v.sku||!v.category)throw Error('Name, SKU and category are required.');
        if(v.name.length>100||v.sku.length>40)throw Error('Name or SKU is too long.');
        v.price=number(v.price,'Price');v.quantity=number(v.quantity,'Quantity',true);v.threshold=number(v.threshold,'Reorder threshold',true);
        if(v.price<0||v.quantity<0||v.threshold<0)throw Error('Price, quantity and threshold cannot be negative.');
        if(data.products.some(p=>p.sku.toLowerCase()===v.sku.toLowerCase()&&p.id!==Number(v.id)))throw Error('This SKU already exists. Use a unique SKU.');
        if(v.id){const old=data.products.find(p=>p.id===Number(v.id));if(!old)throw Error('Product not found.'); v.quantity=old.quantity;Object.assign(old,v,{id:old.id}); result=old;}
        else {v.id=Math.max(0,...data.products.map(p=>p.id))+1;v.icon='box-seam';data.products.push(v);result=v;}
      } else if(action==='delete-product' || action==='restore-product') {
        const product=data.products.find(p=>p.id===Number(payload.id));
        if(!product)throw Error('Product not found.');
        if(action==='delete-product') {
          if(product.deleted)throw Error('This product has already been deleted.');
          const openOrders=data.orders.filter(o=>['Pending','Processing'].includes(o.status)&&o.items.some(i=>i.productId===product.id));
          if(openOrders.length)throw Error('This product belongs to '+openOrders.length+' open order(s). Fulfill or cancel those orders before deleting it.');
          product.deleted=true;product.deletedAt=new Date().toISOString();
        } else {product.deleted=false;delete product.deletedAt;}
        result=product;
      } else if(action==='adjust') {
        const product=data.products.find(p=>p.id===Number(payload.productId));if(!product)throw Error('Select a valid product.');
        const change=number(payload.change,'Stock adjustment',true);if(change===0)throw Error('Enter a nonzero adjustment.');
        if(product.quantity+change<0)throw Error('Adjustment would make stock negative.');
        if(!String(payload.reason||'').trim())throw Error('An adjustment reason is required.');
        product.quantity+=change;data.movements.unshift({id:Date.now(),productId:product.id,name:product.name,change,reason:String(payload.reason).trim(),date:new Date().toISOString(),balance:product.quantity});result=product;
      } else if(action==='order') {
        if(!String(payload.customer||'').trim())throw Error('Customer name is required.');
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email||''))throw Error('Enter a valid customer email.');
        if(!payload.items?.length)throw Error('Add at least one product.');
        const combined=new Map();
        payload.items.forEach(item=>{const q=number(item.quantity,'Quantity',true);if(q<=0)throw Error('Quantity must be greater than zero.');combined.set(Number(item.productId),(combined.get(Number(item.productId))||0)+q);});
        const items=[...combined].map(([id,quantity])=>{const product=data.products.find(p=>p.id===id);if(!product||product.deleted||product.status!=='Active')throw Error('Select an active product.');if(quantity>product.quantity)throw Error(product.name+': only '+product.quantity+' available.');return {productId:id,name:product.name,sku:product.sku,price:product.price,quantity};});
        const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0),discount=subtotal>=2000?Math.round(subtotal*10)/100:0,shipping=subtotal-discount<1000?50:0,date=new Date().toISOString();
        result={id:Math.max(1000,...data.orders.map(o=>o.id))+1,customer:String(payload.customer).trim(),email:payload.email,date,status:'Pending',items,subtotal,discount,shipping,total:Math.round((subtotal-discount+shipping)*100)/100,history:[{status:'Pending',date,note:'Order created · stock reserved'}]};
        items.forEach(item=>{const product=data.products.find(p=>p.id===item.productId);product.quantity-=item.quantity;data.movements.unshift({id:Date.now()+product.id,productId:product.id,name:product.name,change:-item.quantity,reason:'Reserved for order #SF-'+result.id,date,balance:product.quantity});});data.orders.unshift(result);
      } else if(action==='status') {
        const order=data.orders.find(o=>o.id===Number(payload.id));if(!order)throw Error('Order not found.');
        const transitions={Pending:['Processing','Cancelled'],Processing:['Fulfilled','Cancelled'],Fulfilled:[],Cancelled:[]};
        if(!transitions[order.status].includes(payload.status))throw Error('This status transition is not available.');
        const date=new Date().toISOString();
        if(payload.status==='Cancelled')order.items.forEach(item=>{const product=data.products.find(p=>p.id===item.productId);product.quantity+=item.quantity;data.movements.unshift({id:Date.now()+product.id,productId:product.id,name:product.name,change:item.quantity,reason:'Cancelled order #SF-'+order.id,date,balance:product.quantity});});
        order.status=payload.status;order.history.push({status:payload.status,date,note:payload.status==='Cancelled'?'Order cancelled · reserved stock restored':'Order moved to '+payload.status.toLowerCase()});result=order;
      } else if(action==='profile') {
        if(!String(payload.name||'').trim()||!/^\S+@\S+\.\S+$/.test(payload.email||''))throw Error('Enter your name and a valid email.');
        if(!['Manager','Operator','Viewer'].includes(payload.role))throw Error('Select a valid demo role.');
        data.profile={name:String(payload.name).trim(),email:payload.email,role:payload.role};result=data.profile;
      } else if(action==='preferences') {data.preferences={...data.preferences,...payload};result=data.preferences;}
      else if(action==='reset'){data=seed();result=data;}
      else throw Error('Unsupported demo action.');
      save();return copy(result);
    } catch(error){data=before;throw error;}
  }
  return {request:(action,payload)=>{const d=$.Deferred();setTimeout(()=>{try{d.resolve(run(action,payload));}catch(e){d.reject({message:e.message});}},180);return d.promise();}};
})();
