import {test} from 'node:test';
import assert from 'node:assert/strict';
import {productColorHex,productColorBackground} from '../src/lib/product-colors';
import {productSchema} from '../src/lib/validation';
test('colour names normalize case and whitespace instead of using sandal fallback',()=>{
 assert.equal(productColorHex(' red '),'#ff0000');assert.equal(productColorHex('RED'),'#ff0000');assert.equal(productColorHex('sky-blue'),'#cce2eb');assert.equal(productColorHex('sandal'),'#d2b48c');
 assert.equal(productColorHex('Red','#b01234'),'#b01234');assert.equal(productColorHex('#AABBCC'),'#AABBCC');
 assert.match(productColorBackground('Assorted Pastels'),/linear-gradient/);assert.match(productColorBackground('Unknown shade'),/repeating-linear-gradient/);
});
test('saved custom shades survive product validation and reject invalid CSS',()=>{
 const value={name:'Red dress',slug:'red-dress',description:'A sample red dress.',categoryId:'dresses',price:100,images:[],variants:[{id:'v1',size:'M',color:'Red',colorHex:'#b01234',stock:1}],active:true,featured:false};
 assert.equal(productSchema.parse(value).variants[0].colorHex,'#b01234');
 assert.equal(productSchema.safeParse({...value,variants:[{...value.variants[0],colorHex:'url(evil)'}]}).success,false);
});
