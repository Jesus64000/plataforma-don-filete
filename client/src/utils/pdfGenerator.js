import jsPDF from 'jspdf';

export const generateTicket = (orderData, cartItems, total) => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 200] // Formato tipo Ticket (80mm ancho)
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 10; // Posición vertical inicial

    // 1. ENCABEZADO
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("DON FILETE", pageWidth / 2, y, { align: "center" });
    y += 5;
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Premium Quality Meats", pageWidth / 2, y, { align: "center" });
    y += 5;
    doc.text("Cabimas, Zulia - Venezuela", pageWidth / 2, y, { align: "center" });
    y += 5;
    doc.text("Tlf: +58 412-1673807", pageWidth / 2, y, { align: "center" });
    y += 5;
    doc.text("-------------------------------------------", pageWidth / 2, y, { align: "center" });
    y += 5;

    // 2. DATOS DEL CLIENTE
    doc.setFontSize(9);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 5, y);
    y += 4;
    doc.text(`Cliente: ${orderData.name}`, 5, y);
    y += 4;
    doc.text(`Tlf: ${orderData.phone}`, 5, y);
    y += 4;
    
    // Entrega
    const tipoEntrega = orderData.deliveryMethod === 'delivery' ? 'Delivery' : 'Retiro en Tienda';
    doc.text(`Entrega: ${tipoEntrega}`, 5, y);
    y += 4;
    
    if (orderData.deliveryMethod === 'delivery') {
        doc.setFontSize(7);
        // Dividir dirección larga en varias líneas
        const splitAddr = doc.splitTextToSize(`Dir: ${orderData.address}`, 70);
        doc.text(splitAddr, 5, y);
        y += (splitAddr.length * 3) + 2;
    }

    if (orderData.isThirdParty) {
        doc.setFontSize(8);
        doc.text(`Recibe: ${orderData.receiverName}`, 5, y);
        y += 4;
    }

    doc.text("-------------------------------------------", pageWidth / 2, y, { align: "center" });
    y += 5;

    // 3. DETALLE DE PRODUCTOS
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Cant   Producto", 5, y);
    doc.text("Total", 75, y, { align: "right" });
    y += 4;
    doc.setFont("helvetica", "normal");

    cartItems.forEach(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        const unit = item.unit_type === 'KG' ? 'kg' : 'un';
        
        // Nombre producto (recortado si es muy largo)
        const name = item.name.length > 18 ? item.name.substring(0, 18) + '..' : item.name;
        
        doc.text(`${item.quantity}${unit}`, 5, y);
        doc.text(`${name}`, 20, y);
        doc.text(`$${itemTotal}`, 75, y, { align: "right" });
        y += 4;
    });

    doc.text("-------------------------------------------", pageWidth / 2, y, { align: "center" });
    y += 5;

    // 4. TOTALES
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    
    // Subtotal
    doc.text("Subtotal:", 40, y, { align: "right" });
    doc.text(`$${(total - (orderData.deliveryMethod === 'delivery' ? 3 : 0)).toFixed(2)}`, 75, y, { align: "right" });
    y += 5;

    // Envío
    if (orderData.deliveryMethod === 'delivery') {
        doc.text("Envío:", 40, y, { align: "right" });
        doc.text(`$3.00`, 75, y, { align: "right" });
        y += 5;
    }

    // TOTAL FINAL
    doc.setFontSize(12);
    doc.text("TOTAL A PAGAR:", 40, y, { align: "right" });
    doc.text(`$${total.toFixed(2)}`, 75, y, { align: "right" });
    y += 10;

    // 5. PIE DE PÁGINA
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text("Gracias por su preferencia!", pageWidth / 2, y, { align: "center" });
    y += 4;
    doc.text("Este documento es un comprobante de pedido", pageWidth / 2, y, { align: "center" });
    y += 3;
    doc.text("No válido como factura fiscal", pageWidth / 2, y, { align: "center" });

    // Guardar PDF
    doc.save(`Pedido_DonFilete_${Date.now()}.pdf`);
};
