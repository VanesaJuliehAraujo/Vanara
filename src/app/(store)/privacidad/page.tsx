export default function PrivacidadPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#4a3570] mb-2">Política de Privacidad</h1>
      <p className="text-sm text-[#b89fd4] mb-10">Última actualización: diciembre de 2026</p>

      <div className="space-y-8 text-sm text-[#4a3570] leading-relaxed">

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">1. Responsable del tratamiento</h2>
          <p>
            Vanara, marca colombiana especializada en bordados con sede en Palermo, Huila, es responsable del tratamiento de los datos personales recolectados a través de este sitio web, en cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013.
          </p>
          <p className="mt-2">
            Contacto del responsable:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Correo: <a href="mailto:vanaracol@gmail.com" className="text-[#4a3570] underline">vanaracol@gmail.com</a></li>
            <li>WhatsApp: <a href="https://wa.me/573024469077" target="_blank" rel="noopener noreferrer" className="text-[#4a3570] underline">+57 302 446 9077</a></li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">2. Datos que recolectamos</h2>
          <p>Al realizar una compra, recolectamos los siguientes datos personales:</p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Nombre completo</li>
            <li>Número de cédula</li>
            <li>Correo electrónico</li>
            <li>Número de teléfono/celular</li>
            <li>Dirección de envío (departamento, ciudad, dirección)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">3. Finalidad del tratamiento</h2>
          <p>Los datos recolectados se utilizan exclusivamente para:</p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Procesar y gestionar los pedidos realizados.</li>
            <li>Coordinar el envío y entrega de los productos.</li>
            <li>Enviar notificaciones relacionadas con el pedido (confirmación, estado, guía de envío).</li>
            <li>Atender solicitudes de soporte o reclamaciones.</li>
            <li>Aplicar descuentos de primera compra.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">4. Compartición de datos con terceros</h2>
          <p>
            Vanara no vende, alquila ni comparte tus datos personales con terceros con fines comerciales. Los datos pueden ser compartidos únicamente con:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li><strong>Empresas de transporte</strong> — para efectuar la entrega del pedido.</li>
            <li><strong>Wompi</strong> — plataforma de pagos, para procesar la transacción de forma segura.</li>
          </ul>
          <p className="mt-2">
            Estos terceros tienen sus propias políticas de privacidad y solo reciben la información estrictamente necesaria para prestar su servicio.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">5. Conservación de los datos</h2>
          <p>
            Los datos personales se conservan durante el tiempo necesario para cumplir con la finalidad de la compra y las obligaciones legales aplicables. Una vez cumplido ese período, los datos son eliminados de forma segura.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">6. Derechos del titular</h2>
          <p>
            De acuerdo con la Ley 1581 de 2012, tienes derecho a:
          </p>
          <ul className="mt-2 ml-4 space-y-1 list-disc text-[#7c6aad]">
            <li>Conocer, actualizar y rectificar tus datos personales.</li>
            <li>Solicitar la supresión de tus datos cuando no sean necesarios para la finalidad que motivó su recolección.</li>
            <li>Revocar la autorización de tratamiento en cualquier momento.</li>
            <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).</li>
          </ul>
          <p className="mt-2">
            Para ejercer cualquiera de estos derechos, escríbenos a <a href="mailto:vanaracol@gmail.com" className="text-[#4a3570] underline">vanaracol@gmail.com</a>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">7. Seguridad</h2>
          <p>
            Implementamos medidas técnicas y organizativas para proteger tus datos personales contra accesos no autorizados, pérdida o alteración. Los pagos se procesan mediante conexión cifrada (HTTPS) y nunca almacenamos datos de tarjetas bancarias.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#4a3570] mb-3">8. Cambios en la política</h2>
          <p>
            Vanara puede actualizar esta política en cualquier momento. Te notificaremos de cambios significativos publicando la nueva versión en este sitio con la fecha de actualización correspondiente.
          </p>
        </section>

      </div>
    </div>
  )
}
