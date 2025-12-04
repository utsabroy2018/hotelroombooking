// src/components/PrintButton.jsx
import React from 'react';
export default function PrintButton(){
return <button onClick={()=>window.print()}>Print Receipt</button>;
}