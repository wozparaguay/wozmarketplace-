export type Language = 'es' | 'en' | 'pt';

export interface FAQItem {
  q: Record<Language, string>;
  a: Record<Language, string>;
}

export interface FAQCategory {
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  faqs: FAQItem[];
}

export const faqData: FAQCategory[] = [
  {
    title: { es: 'El respaldo: Woz Paraguay Holding', en: 'El respaldo: Woz Paraguay Holding', pt: 'El respaldo: Woz Paraguay Holding' },
    subtitle: { es: 'Conoce la solidez corporativa y el equipo experto que protege y potencia tu negocio.', en: 'Conoce la solidez corporativa y el equipo experto que protege y potencia tu negocio.', pt: 'Conoce la solidez corporativa y el equipo experto que protege y potencia tu negocio.' },
    faqs: [
      {
        q: { es: '¿Qué es el ecosistema Woz Paraguay holding?', en: '¿Qué es el ecosistema Woz Paraguay holding?', pt: '¿Qué es el ecosistema Woz Paraguay holding?' },
        a: { es: 'Es un conglomerado tecnológico integral diseñado para impulsar el comercio electrónico y la digitalización. Engloba múltiples divisiones especializadas como Woz Marketplace, Woz Dropshipping, Woz Payments, Woz Designs y Woz Games. No somos solo una plataforma, somos todo un ecosistema tecnológico en Paraguay creado para respaldar y escalar tu negocio con infraestructura de primer nivel.', en: 'Es un conglomerado tecnológico integral diseñado para impulsar el comercio electrónico y la digitalización. Engloba múltiples divisiones especializadas como Woz Marketplace, Woz Dropshipping, Woz Payments, Woz Designs y Woz Games. No somos solo una plataforma, somos todo un ecosistema tecnológico en Paraguay creado para respaldar y escalar tu negocio con infraestructura de primer nivel.', pt: 'Es un conglomerado tecnológico integral diseñado para impulsar el comercio electrónico y la digitalización. Engloba múltiples divisiones especializadas como Woz Marketplace, Woz Dropshipping, Woz Payments, Woz Designs y Woz Games. No somos solo una plataforma, somos todo un ecosistema tecnológico en Paraguay creado para respaldar y escalar tu negocio con infraestructura de primer nivel.' }
      },
      {
        q: { es: '¿Quién lo fundó?', en: '¿Quién lo fundó?', pt: '¿Quién lo fundó?' },
        a: { es: 'Fue fundado por Héctor González, un emprendedor visionario que desde el año 2015 impulsa un modelo de comercio electrónico anticipado a su tiempo. Su enfoque siempre ha sido simplificar la creación de negocios online mediante herramientas accesibles, automatizadas y escalables.', en: 'Fue fundado por Héctor González, un emprendedor visionario que desde el año 2015 impulsa un modelo de comercio electrónico anticipado a su tiempo. Su enfoque siempre ha sido simplificar la creación de negocios online mediante herramientas accesibles, automatizadas y escalables.', pt: 'Fue fundado por Héctor González, un emprendedor visionario que desde el año 2015 impulsa un modelo de comercio electrónico anticipado a su tiempo. Su enfoque siempre ha sido simplificar la creación de negocios online mediante herramientas accesibles, automatizadas y escalables.' }
      },
      {
        q: { es: '¿Qué trayectoria tiene?', en: '¿Qué trayectoria tiene?', pt: '¿Qué trayectoria tiene?' },
        a: { es: 'Desde 2015, Héctor y el equipo de Woz han estado desarrollando y perfeccionando ecosistemas digitales. Contamos con amplia experiencia conectando soluciones de marketplace, dropshipping y procesadores de pago para que los emprendedores operen dentro de una estructura tecnológica completa y probada.', en: 'Desde 2015, Héctor y el equipo de Woz han estado desarrollando y perfeccionando ecosistemas digitales. Contamos con amplia experiencia conectando soluciones de marketplace, dropshipping y procesadores de pago para que los emprendedores operen dentro de una estructura tecnológica completa y probada.', pt: 'Desde 2015, Héctor y el equipo de Woz han estado desarrollando y perfeccionando ecosistemas digitales. Contamos con amplia experiencia conectando soluciones de marketplace, dropshipping y procesadores de pago para que los emprendedores operen dentro de una estructura tecnológica completa y probada.' }
      },
      {
        q: { es: '¿Cuántas empresas o plataformas actualmente tiene?', en: '¿Cuántas empresas o plataformas actualmente tiene?', pt: '¿Cuántas empresas o plataformas actualmente tiene?' },
        a: { es: "El holding se compone de 5 plataformas principales interconectadas:\n- Woz Marketplace: La plataforma de ventas 'white-label'\n- Woz Dropshipping: Logística y red de proveedores\n- Woz Payments: Nuestra propia pasarela financiera\n- Woz Designs: Agencia creativa y de diseño\n- Woz Games: Desarrollo de entretenimiento\n\nTendrás cada herramienta de crecimiento en un solo lugar.", en: "El holding se compone de 5 plataformas principales interconectadas:\n- Woz Marketplace: La plataforma de ventas 'white-label'\n- Woz Dropshipping: Logística y red de proveedores\n- Woz Payments: Nuestra propia pasarela financiera\n- Woz Designs: Agencia creativa y de diseño\n- Woz Games: Desarrollo de entretenimiento\n\nTendrás cada herramienta de crecimiento en un solo lugar.", pt: "El holding se compone de 5 plataformas principales interconectadas:\n- Woz Marketplace: La plataforma de ventas 'white-label'\n- Woz Dropshipping: Logística y red de proveedores\n- Woz Payments: Nuestra propia pasarela financiera\n- Woz Designs: Agencia creativa y de diseño\n- Woz Games: Desarrollo de entretenimiento\n\nTendrás cada herramienta de crecimiento en un solo lugar." }
      },
      {
        q: { es: '¿Hay respaldo periodístico?', en: '¿Hay respaldo periodístico?', pt: '¿Hay respaldo periodístico?' },
        a: { es: 'Sí, nuestra trayectoria de innovación constante desde 2015 y nuestro enfoque en democratizar la tecnología en Paraguay ha sido cubierto y reconocido por diversos medios y prensa enfocada en negocios, respaldando nuestra solidez.', en: 'Sí, nuestra trayectoria de innovación constante desde 2015 y nuestro enfoque en democratizar la tecnología en Paraguay ha sido cubierto y reconocido por diversos medios y prensa enfocada en negocios, respaldando nuestra solidez.', pt: 'Sí, nuestra trayectoria de innovación constante desde 2015 y nuestro enfoque en democratizar la tecnología en Paraguay ha sido cubierto y reconocido por diversos medios y prensa enfocada en negocios, respaldando nuestra solidez.' }
      },
    ]
  },
  {
    title: { es: 'Sobre Woz Marketplace', en: 'Sobre Woz Marketplace', pt: 'Sobre Woz Marketplace' },
    subtitle: { es: 'Todo lo que debes saber sobre tu nueva plataforma de ventas online.', en: 'Todo lo que debes saber sobre tu nueva plataforma de ventas online.', pt: 'Todo lo que debes saber sobre tu nueva plataforma de ventas online.' },
    faqs: [
      {
        q: { es: '¿Qué es Woz Marketplace?', en: '¿Qué es Woz Marketplace?', pt: '¿Qué es Woz Marketplace?' },
        a: { es: 'Es un ecosistema ecommerce multi-sistema de marca blanca. Te entregamos un marketplace completo con ofertas relâmpago, búsqueda inteligente, integración logística y seguridad garantizada. Todo listo para que lo adaptes a tu negocio y comiences a vender desde el primer día.', en: 'Es un ecosistema ecommerce multi-sistema de marca blanca. Te entregamos un marketplace completo con ofertas relâmpago, búsqueda inteligente, integración logística y seguridad garantizada. Todo listo para que lo adaptes a tu negocio y comiences a vender desde el primer día.', pt: 'Es un ecosistema ecommerce multi-sistema de marca blanca. Te entregamos un marketplace completo con ofertas relâmpago, búsqueda inteligente, integración logística y seguridad garantizada. Todo listo para que lo adaptes a tu negocio y comiences a vender desde el primer día.' }
      },
      {
        q: { es: '¿Cómo puedo usar Woz Marketplace?', en: '¿Cómo puedo usar Woz Marketplace?', pt: '¿Cómo puedo usar Woz Marketplace?' },
        a: { es: 'Funciona como tu propia infraestructura tecnológica. Simplemente adquieres la plataforma, accedes a tu panel administrativo, personalizas tu diseño sin tocar código y publicas tus productos. Desde ahí, podrás gestionar ventas, clientes e inventario en tiempo real.', en: 'Funciona como tu propia infraestructura tecnológica. Simplemente adquieres la plataforma, accedes a tu panel administrativo, personalizas tu diseño sin tocar código y publicas tus productos. Desde ahí, podrás gestionar ventas, clientes e inventario en tiempo real.', pt: 'Funciona como tu propia infraestructura tecnológica. Simplemente adquieres la plataforma, accedes a tu panel administrativo, personalizas tu diseño sin tocar código y publicas tus productos. Desde ahí, podrás gestionar ventas, clientes e inventario en tiempo real.' }
      },
      {
        q: { es: '¿Puedo personalizar mi tienda con mi logo y nombre?', en: '¿Puedo personalizar mi tienda con mi logo y nombre?', pt: '¿Puedo personalizar mi tienda con mi logo y nombre?' },
        a: { es: "¡Totalmente! Woz Marketplace es un sistema 'white-label' (marca blanca). Podrás personalizarla con el logo, los colores corporativos y el nombre de tu marca para que la tienda sea 100% tuya y de cara a tus clientes.", en: "¡Totalmente! Woz Marketplace es un sistema 'white-label' (marca blanca). Podrás personalizarla con el logo, los colores corporativos y el nombre de tu marca para que la tienda sea 100% tuya y de cara a tus clientes.", pt: "¡Totalmente! Woz Marketplace es un sistema 'white-label' (marca blanca). Podrás personalizarla con el logo, los colores corporativos y el nombre de tu marca para que la tienda sea 100% tuya y de cara a tus clientes." }
      },
      {
        q: { es: '¿Puedo vender mis productos propios?', en: '¿Puedo vender mis productos propios?', pt: '¿Puedo vender mis productos propios?' },
        a: { es: 'Claro que sí. La plataforma está optimizada para que cargues y vendas tus propios productos físicos, artesanías o artículos. Además, cuentas con un sistema de inventario completo para controlar el stock de tu mercadería.', en: 'Claro que sí. La plataforma está optimizada para que cargues y vendas tus propios productos físicos, artesanías o artículos. Además, cuentas con un sistema de inventario completo para controlar el stock de tu mercadería.', pt: 'Claro que sí. La plataforma está optimizada para que cargues y vendas tus propios productos físicos, artesanías o artículos. Además, cuentas con un sistema de inventario completo para controlar el stock de tu mercadería.' }
      },
      {
        q: { es: '¿Qué me entregan ustedes?', en: '¿Qué me entregan ustedes?', pt: '¿Qué me entregan ustedes?' },
        a: { es: 'Te entregamos tu tienda personalizada completa lista para vender, con todo incluido:\n- Código fuente completo (Frontend y Backend) 100% editable con tu marca\n- Panel administrativo completo con carga masiva, inventario y seguimiento\n- Hosting, dominio por 1 año y certificado SSL incluidos\n- Instalación, personalización y conexiones de pagos y envíos listas para operar', en: 'Te entregamos tu tienda personalizada completa lista para vender, con todo incluido:\n- Código fuente completo (Frontend y Backend) 100% editable con tu marca\n- Panel administrativo completo con carga masiva, inventario y seguimiento\n- Hosting, dominio por 1 año y certificado SSL incluidos\n- Instalación, personalización y conexiones de pagos y envíos listas para operar', pt: 'Te entregamos tu tienda personalizada completa lista para vender, con todo incluido:\n- Código fuente completo (Frontend y Backend) 100% editable con tu marca\n- Panel administrativo completo con carga masiva, inventario y seguimiento\n- Hosting, dominio por 1 año y certificado SSL incluidos\n- Instalación, personalización y conexiones de pagos y envíos listas para operar' }
      },
    ]
  },
  {
    title: { es: 'Sobre los precios', en: 'Sobre los precios', pt: 'Sobre los precios' },
    subtitle: { es: 'Un solo precio transparente y sin ataduras para tu negocio.', en: 'Un solo precio transparente y sin ataduras para tu negocio.', pt: 'Un solo precio transparente y sin ataduras para tu negocio.' },
    faqs: [
      {
        q: { es: '¿Cuánto me cuesta Woz Marketplace?', en: '¿Cuánto me cuesta Woz Marketplace?', pt: '¿Cuánto me cuesta Woz Marketplace?' },
        a: { es: 'El precio único por toda la tienda personalizada completa es de 499 USD (pago único).\n\nIncluye plataforma completa, código editable, panel administrativo, hosting y dominio por 1 año, certificado SSL, instalación, personalización e integraciones listas para operar.', en: 'El precio único por toda la tienda personalizada completa es de 499 USD (pago único).\n\nIncluye plataforma completa, código editable, panel administrativo, hosting y dominio por 1 año, certificado SSL, instalación, personalización e integraciones listas para operar.', pt: 'El precio único por toda la tienda personalizada completa es de 499 USD (pago único).\n\nIncluye plataforma completa, código editable, panel administrativo, hosting y dominio por 1 año, certificado SSL, instalación, personalización e integraciones listas para operar.' }
      },
      {
        q: { es: '¿Hay pagos mensuales?', en: '¿Hay pagos mensuales?', pt: '¿Hay pagos mensuales?' },
        a: { es: 'No. El único precio por toda la tienda personalizada es un pago único de 499 USD, sin mensualidades obligatorias ni costos ocultos.', en: 'No. El único precio por toda la tienda personalizada es un pago único de 499 USD, sin mensualidades obligatorias ni costos ocultos.', pt: 'No. El único precio por toda la tienda personalizada es un pago único de 499 USD, sin mensualidades obligatorias ni costos ocultos.' }
      },
      {
        q: { es: '¿Hay pagos extra de dominio o alojamiento?', en: '¿Hay pagos extra de dominio o alojamiento?', pt: '¿Hay pagos extra de dominio o alojamiento?' },
        a: { es: 'No tienes que pagar nada adicional para comenzar: tu pago único de 499 USD ya incluye hosting, dominio por 1 año, certificado SSL e instalación completa.', en: 'No tienes que pagar nada adicional para comenzar: tu pago único de 499 USD ya incluye hosting, dominio por 1 año, certificado SSL e instalación completa.', pt: 'No tienes que pagar nada adicional para comenzar: tu pago único de 499 USD ya incluye hosting, dominio por 1 año, certificado SSL e instalación completa.' }
      },
      {
        q: { es: '¿Si tengo dominio puedo usar Woz Marketplace?', en: '¿Si tengo dominio puedo usar Woz Marketplace?', pt: '¿Si tengo dominio puedo usar Woz Marketplace?' },
        a: { es: 'Por supuesto. Si ya compraste tu propio dominio (ej. www.mitienda.com), nuestro equipo técnico lo conectará rápidamente a tu nueva tienda en Woz Marketplace para que sigas manteniendo tu identidad comercial intacta.', en: 'Por supuesto. Si ya compraste tu propio dominio (ej. www.mitienda.com), nuestro equipo técnico lo conectará rápidamente a tu nueva tienda en Woz Marketplace para que sigas manteniendo tu identidad comercial intacta.', pt: 'Por supuesto. Si ya compraste tu propio dominio (ej. www.mitienda.com), nuestro equipo técnico lo conectará rápidamente a tu nueva tienda en Woz Marketplace para que sigas manteniendo tu identidad comercial intacta.' }
      },
    ]
  },
  {
    title: { es: 'Sobre integraciones', en: 'Sobre integraciones', pt: 'Sobre integraciones' },
    subtitle: { es: 'Conexiones listas para recibir pagos y expandir tus fronteras.', en: 'Conexiones listas para recibir pagos y expandir tus fronteras.', pt: 'Conexiones listas para recibir pagos y expandir tus fronteras.' },
    faqs: [
      {
        q: { es: '¿Tienen integraciones de pago?', en: '¿Tienen integraciones de pago?', pt: '¿Tienen integraciones de pago?' },
        a: { es: 'Sí, el ecosistema cuenta con Woz Payments y está preparado para integrarse con sistemas de cobro para que tus clientes paguen con tarjetas y métodos locales.', en: 'Sí, el ecosistema cuenta con Woz Payments y está preparado para integrarse con sistemas de cobro para que tus clientes paguen con tarjetas y métodos locales.', pt: 'Sí, el ecosistema cuenta con Woz Payments y está preparado para integrarse con sistemas de cobro para que tus clientes paguen con tarjetas y métodos locales.' }
      },
      {
        q: { es: '¿Cuánto cuesta la integración?', en: '¿Cuánto cuesta la integración?', pt: '¿Cuánto cuesta la integración?' },
        a: { es: 'Las integraciones de pago y logística tienen un costo asociado:\n- 1.500.000 Gs anuales (por el mantenimiento de integraciones conectadas)', en: 'Las integraciones de pago y logística tienen un costo asociado:\n- 1.500.000 Gs anuales (por el mantenimiento de integraciones conectadas)', pt: 'Las integraciones de pago y logística tienen un costo asociado:\n- 1.500.000 Gs anuales (por el mantenimiento de integraciones conectadas)' }
      },
      {
        q: { es: '¿Hay comisiones por transacción?', en: '¿Hay comisiones por transacción?', pt: '¿Hay comisiones por transacción?' },
        a: { es: 'Sí, mantenemos un esquema justo por el procesamiento financiero:\n- 3,9% + 1 USD (por cada venta procesada a través de las pasarelas integradas)', en: 'Sí, mantenemos un esquema justo por el procesamiento financiero:\n- 3,9% + 1 USD (por cada venta procesada a través de las pasarelas integradas)', pt: 'Sí, mantenemos un esquema justo por el procesamiento financiero:\n- 3,9% + 1 USD (por cada venta procesada a través de las pasarelas integradas)' }
      },
      {
        q: { es: '¿Puedo vender productos físicos y digitales en el extranjero?', en: '¿Puedo vender productos físicos y digitales en el extranjero?', pt: '¿Puedo vender productos físicos y digitales en el extranjero?' },
        a: { es: '¡El mundo es tuyo! Woz Marketplace permite gestionar monedas y cobros internacionales. Puedes enviar productos físicos al extranjero conectando correos internacionales, o entregar archivos digitales de forma automática e instantánea.', en: '¡El mundo es tuyo! Woz Marketplace permite gestionar monedas y cobros internacionales. Puedes enviar productos físicos al extranjero conectando correos internacionales, o entregar archivos digitales de forma automática e instantánea.', pt: '¡El mundo es tuyo! Woz Marketplace permite gestionar monedas y cobros internacionales. Puedes enviar productos físicos al extranjero conectando correos internacionales, o entregar archivos digitales de forma automática e instantánea.' }
      },
    ]
  },
  {
    title: { es: 'Sobre los cobros', en: 'Sobre los cobros', pt: 'Sobre los cobros' },
    subtitle: { es: 'Transparencia absoluta en cómo y cuándo recibes el dinero de tus ventas.', en: 'Transparencia absoluta en cómo y cuándo recibes el dinero de tus ventas.', pt: 'Transparencia absoluta en cómo y cuándo recibes el dinero de tus ventas.' },
    faqs: [
      {
        q: { es: '¿Cómo cobro mis ventas internacionales?', en: '¿Cómo cobro mis ventas internacionales?', pt: '¿Cómo cobro mis ventas internacionales?' },
        a: { es: 'Gracias a la integración con pasarelas de pago globales dentro de Woz Payments, el dinero de tus clientes extranjeros se procesa de forma segura y se deposita directamente en las cuentas bancarias o billeteras que vincules a tu panel administrativo.', en: 'Gracias a la integración con pasarelas de pago globales dentro de Woz Payments, el dinero de tus clientes extranjeros se procesa de forma segura y se deposita directamente en las cuentas bancarias o billeteras que vincules a tu panel administrativo.', pt: 'Gracias a la integración con pasarelas de pago globales dentro de Woz Payments, el dinero de tus clientes extranjeros se procesa de forma segura y se deposita directamente en las cuentas bancarias o billeteras que vincules a tu panel administrativo.' }
      },
      {
        q: { es: '¿Hay alguna comisión por desembolso en cuenta?', en: '¿Hay alguna comisión por desembolso en cuenta?', pt: '¿Hay alguna comisión por desembolso en cuenta?' },
        a: { es: 'Woz no te cobra por transferir tu propio dinero ganado a tu cuenta. Solo debes contemplar las tasas de transferencia que cobre tu entidad bancaria local por la recepción de transferencias internacionales o retiros desde la pasarela.', en: 'Woz no te cobra por transferir tu propio dinero ganado a tu cuenta. Solo debes contemplar las tasas de transferencia que cobre tu entidad bancaria local por la recepción de transferencias internacionales o retiros desde la pasarela.', pt: 'Woz no te cobra por transferir tu propio dinero ganado a tu cuenta. Solo debes contemplar las tasas de transferencia que cobre tu entidad bancaria local por la recepción de transferencias internacionales o retiros desde la pasarela.' }
      },
    ]
  },
  {
    title: { es: 'Otras preguntas frecuentes', en: 'Otras preguntas frecuentes', pt: 'Otras preguntas frecuentes' },
    subtitle: { es: 'Respuestas rápidas sobre envíos, entregas y automatización dropshipping.', en: 'Respuestas rápidas sobre envíos, entregas y automatización dropshipping.', pt: 'Respuestas rápidas sobre envíos, entregas y automatización dropshipping.' },
    faqs: [
      {
        q: { es: '¿Pueden mis compradores pagar contra entrega?', en: '¿Pueden mis compradores pagar contra entrega?', pt: '¿Pueden mis compradores pagar contra entrega?' },
        a: { es: "Sí, tú controlas cómo te pagan. Desde tu panel de administración puedes activar fácilmente la opción de 'Pago contra entrega' (Cash on delivery), lo cual es ideal para generar extrema confianza en tus compradores locales.", en: "Sí, tú controlas cómo te pagan. Desde tu panel de administración puedes activar fácilmente la opción de 'Pago contra entrega' (Cash on delivery), lo cual es ideal para generar extrema confianza en tus compradores locales.", pt: "Sí, tú controlas cómo te pagan. Desde tu panel de administración puedes activar fácilmente la opción de 'Pago contra entrega' (Cash on delivery), lo cual es ideal para generar extrema confianza en tus compradores locales." }
      },
      {
        q: { es: '¿Puedo hacer los envíos por mi cuenta?', en: '¿Puedo hacer los envíos por mi cuenta?', pt: '¿Puedo hacer los envíos por mi cuenta?' },
        a: { es: 'Absolutamente. Tienes total libertad logística. Puedes utilizar las empresas de paquetería sugeridas por el sistema o configurar tus propios métodos de envío, transportistas privados, e incluso ofrecer retiro gratis en tu local físico.', en: 'Absolutamente. Tienes total libertad logística. Puedes utilizar las empresas de paquetería sugeridas por el sistema o configurar tus propios métodos de envío, transportistas privados, e incluso ofrecer retiro gratis en tu local físico.', pt: 'Absolutamente. Tienes total libertad logística. Puedes utilizar las empresas de paquetería sugeridas por el sistema o configurar tus propios métodos de envío, transportistas privados, e incluso ofrecer retiro gratis en tu local físico.' }
      },
      {
        q: { es: '¿Hay rastreo de paquetes?', en: '¿Hay rastreo de paquetes?', pt: '¿Hay rastreo de paquetes?' },
        a: { es: "Sí, el sistema está preparado para que puedas actualizar el estado del pedido ('Procesando', 'En camino', 'Entregado'). Tus clientes podrán darle seguimiento y recibirán notificaciones de sus compras, reduciendo tu carga de soporte.", en: "Sí, el sistema está preparado para que puedas actualizar el estado del pedido ('Procesando', 'En camino', 'Entregado'). Tus clientes podrán darle seguimiento y recibirán notificaciones de sus compras, reduciendo tu carga de soporte.", pt: "Sí, el sistema está preparado para que puedas actualizar el estado del pedido ('Procesando', 'En camino', 'Entregado'). Tus clientes podrán darle seguimiento y recibirán notificaciones de sus compras, reduciendo tu carga de soporte." }
      },
      {
        q: { es: '¿Puedo convertir mi sitio en plataforma Dropshipping?', en: '¿Puedo convertir mi sitio en plataforma Dropshipping?', pt: '¿Puedo convertir mi sitio en plataforma Dropshipping?' },
        a: { es: 'Por supuesto. El ecosistema está diseñado para integrarse de forma fluida con Woz Dropshipping. Podrás cargar productos de grandes proveedores y venderlos sin necesidad de invertir comprando stock anticipado.', en: 'Por supuesto. El ecosistema está diseñado para integrarse de forma fluida con Woz Dropshipping. Podrás cargar productos de grandes proveedores y venderlos sin necesidad de invertir comprando stock anticipado.', pt: 'Por supuesto. El ecosistema está diseñado para integrarse de forma fluida con Woz Dropshipping. Podrás cargar productos de grandes proveedores y venderlos sin necesidad de invertir comprando stock anticipado.' }
      },
      {
        q: { es: '¿Tiene costo extra activar Dropshipping?', en: '¿Tiene costo extra activar Dropshipping?', pt: '¿Tiene costo extra activar Dropshipping?' },
        a: { es: 'Sí, activar y mantener el modelo de Dropshipping automatizado dentro de tu tienda tiene un costo de:\n- 50.000 Gs mensuales', en: 'Sí, activar y mantener el modelo de Dropshipping automatizado dentro de tu tienda tiene un costo de:\n- 50.000 Gs mensuales', pt: 'Sí, activar y mantener el modelo de Dropshipping automatizado dentro de tu tienda tiene un costo de:\n- 50.000 Gs mensuales' }
      },
    ]
  },
];
