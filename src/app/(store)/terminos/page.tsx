export default function TerminosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#4a3570] mb-2">Términos y Condiciones</h1>
      <p className="text-sm text-[#b89fd4] mb-10">Última actualización: diciembre de 2026</p>

      <div className="space-y-8 text-sm text-[#4a3570] leading-relaxed">

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">1. Información general</h2>
          <p>
            Vanara es una marca colombiana especializada en bordados, con sede en Palermo, Huila, y presencia en todo el territorio nacional a través de sus canales de venta en línea. Al realizar una compra en nuestro sitio web, aceptas los presentes términos y condiciones en su totalidad.
          </p>
          <p className="mt-2">
            Para cualquier consulta puedes contactarnos a través de:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Correo: <a href="mailto:vanaracol@gmail.com" className="text-[#4a3570] underline">vanaracol@gmail.com</a></li>
            <li>WhatsApp: <a href="https://wa.me/573024469077" target="_blank" rel="noopener noreferrer" className="text-[#4a3570] underline">+57 302 446 9077</a></li>
            <li>Instagram: <a href="https://instagram.com/_vanara1" target="_blank" rel="noopener noreferrer" className="text-[#4a3570] underline">@_vanara1</a></li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">2. Productos personalizados</h2>
          <p>
            Todos nuestros productos son elaborados a mano con bordado personalizado según las especificaciones que el cliente indica al momento de la compra (nombre, tipo de bordado y color del hilo).
          </p>
          <p className="mt-2">
            Al tratarse de productos personalizados, el tiempo de producción es de aproximadamente <strong>12 días hábiles</strong> antes del despacho, más el tiempo de envío según la ciudad de destino.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">3. Precios y pagos</h2>
          <p>
            Todos los precios están expresados en pesos colombianos (COP) e incluyen IVA cuando aplica. Los pagos se procesan de forma segura a través de Wompi, plataforma certificada en Colombia que acepta tarjetas de crédito/débito, PSE y Nequi.
          </p>
          <p className="mt-2">
            Vanara no almacena información de tarjetas de crédito ni datos bancarios de sus clientes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">4. Envíos</h2>
          <p>
            Realizamos envíos a todo el territorio colombiano. Los tiempos de entrega varían según el municipio de destino. El costo del envío se calcula automáticamente al ingresar la ciudad en el proceso de compra.
          </p>
          <p className="mt-2">
            Los pedidos que superen el umbral de envío gratis establecido no tendrán costo adicional por transporte.
          </p>
          <p className="mt-2">
            Una vez despachado el pedido, Vanara no se hace responsable por demoras ocasionadas por la empresa transportadora.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">5. Cambios y devoluciones</h2>
          <p>
            Dado que nuestros productos son personalizados y elaborados especialmente para cada cliente, <strong>no se aceptan cambios ni devoluciones</strong> salvo en los siguientes casos:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Imperfecciones en las costuras del producto.</li>
            <li>Producto recibido diferente al solicitado.</li>
          </ul>
          <p className="mt-2">
            Para gestionar una reclamación por estos motivos, el cliente debe contactarnos dentro de los <strong>3 días hábiles</strong> siguientes a la recepción del pedido, adjuntando fotografías del defecto a <a href="mailto:vanaracol@gmail.com" className="text-[#4a3570] underline">vanaracol@gmail.com</a> o por WhatsApp.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">6. Descuentos</h2>
          <p>
            Ofrecemos un descuento del 10% en la primera compra de cada cliente. Este descuento se aplica automáticamente y no es acumulable con otras promociones.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">7. Propiedad intelectual</h2>
          <p>
            Todos los diseños, fotografías, textos y contenidos publicados en este sitio son propiedad de Vanara. Queda prohibida su reproducción total o parcial sin autorización expresa.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">8. Modificaciones</h2>
          <p>
            Vanara se reserva el derecho de actualizar estos términos en cualquier momento. Los cambios entran en vigor desde su publicación en este sitio.
          </p>
        </section>

      </div>
    </div>
  )
}
