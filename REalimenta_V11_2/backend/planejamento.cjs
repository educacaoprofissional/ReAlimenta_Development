const fatores={small:.75,medium:1,large:1.25};
function calcularPlano(items, counts, margin=0){const eq=Object.keys(fatores).reduce((s,k)=>s+(counts[k]||0)*fatores[k],0);return items.map(i=>({...i,kg:i.grams*eq*(1+margin/100)/1000}));}
module.exports={fatores,calcularPlano};
