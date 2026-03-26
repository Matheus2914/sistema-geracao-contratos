"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ContractStorage, getContractsForUser } from "@/lib/contract-storage"
import type { Contract } from "@/lib/types"
import { formatDate, formatCurrency, getStatusLabel, getStatusColor } from "@/lib/utils"
import { FileText, Search, Plus, Trash2, Download, TrendingUp, Calculator, Users } from "lucide-react"
import { getCurrentUser } from "@/lib/auth"

export default function ContratosPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [filteredContracts, setFilteredContracts] = useState<Contract[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [currentUser, setCurrentUser] = useState<string>("")
  const [userFilter, setUserFilter] = useState<string>("TODOS")

  useEffect(() => {
    const loadedContracts = getContractsForUser()
    setContracts(loadedContracts)
    setFilteredContracts(loadedContracts)
    const user = getCurrentUser()
    if (user) {
      setCurrentUser(user.name)
    }
  }, [])

  useEffect(() => {
    let filtered = contracts

    if (userFilter !== "TODOS") {
      filtered = filtered.filter((contract) => contract.createdBy === userFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (contract) =>
          contract.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contract.number.toString().includes(searchTerm) ||
          contract.clientCpfCnpj.includes(searchTerm),
      )
    }

    setFilteredContracts(filtered)
  }, [contracts, searchTerm, userFilter])

  const getVisibleUsers = (userName: string): string[] => {
    switch (userName.toUpperCase()) {
      case "RONALDO":
        return ["RONALDO", "NAYARA", "VITOR"]
      case "GABRIEL":
        return ["GABRIEL", "LEONARDO", "RAMIRO", "VALDECIR"]
      case "LUIS":
      case "RAFAEL":
      case "BIANCA":
      case "MATHEUS":
      case "JAQUELINE":
      case "CECILIA":
        return [
          "RONALDO",
          "NAYARA",
          "VITOR",
          "GABRIEL",
          "LEONARDO",
          "RAMIRO",
          "VALDECIR",
          "MATHEUS",
          "BIANCA",
          "RAFAEL",
          "LUIS",
          "JAQUELINE",
          "CECILIA",
        ]
      default:
        return []
    }
  }

  const visibleUsers = getVisibleUsers(currentUser)
  const showUserFilter = visibleUsers.length > 0

  const handleDeleteContract = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este contrato?")) {
      ContractStorage.deleteContract(id)
      const updatedContracts = contracts.filter((c) => c.id !== id)
      setContracts(updatedContracts)
    }
  }

  const generatePDF = async (contract: Contract) => {
    try {
      const pdfContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Contrato ${contract.number}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
              margin: 0; 
              padding: 20px; 
              line-height: 1.4;
              color: #1a202c;
              background: white;
              font-size: 11px;
            }
            
            .header { 
              text-align: center; 
              margin-bottom: 20px; 
              padding: 15px;
              background: linear-gradient(135deg, #5b6cf6 0%, #7c3aed 100%);
              border-radius: 10px;
              color: white;
              box-shadow: 0 10px 25px rgba(91, 108, 246, 0.3);
            }
            
            .logo { 
              height: 60px; 
              margin-bottom: 15px; 
              display: block;
              margin-left: auto;
              margin-right: auto;
            }
            
            .company-title { 
              font-size: 16px; 
              font-weight: 700; 
              margin-bottom: 8px;
            }
            
            .company-info { 
              font-size: 10px; 
              line-height: 1.3;
            }
            
            .contract-header { 
              text-align: center; 
              margin: 15px 0; 
              padding: 15px;
              background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
              border-radius: 8px;
              border: 2px solid #e2e8f0;
            }
            
            .contract-number { 
              font-size: 18px; 
              font-weight: 700;
              color: #5b6cf6;
              margin-bottom: 5px;
            }
            
            .section { 
              margin-bottom: 15px; 
              background: white;
              padding: 15px; 
              border-radius: 8px;
              border: 1px solid #e2e8f0;
              page-break-inside: avoid;
            }
            
            .section h3 { 
              font-size: 14px; 
              font-weight: 600;
              margin-bottom: 10px; 
              color: white;
              padding: 8px 12px;
              background: linear-gradient(135deg, #5b6cf6 0%, #7c3aed 100%);
              border-radius: 6px;
              text-align: center;
            }
            
            .data-grid { 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 10px; 
              font-size: 11px; 
            }
            
            .data-item { 
              margin-bottom: 8px;
              padding: 8px;
              background: #f8fafc;
              border-radius: 6px;
              border-left: 3px solid #5b6cf6;
            }
            
            .data-item strong { 
              color: #1e293b;
              font-weight: 600;
              display: block;
              margin-bottom: 3px;
              font-size: 10px;
              text-transform: uppercase;
            }
            
            .payment-item { 
              margin-bottom: 10px; 
              padding: 10px; 
              background: #f8fafc;
              border-radius: 6px; 
              border: 1px solid #e2e8f0;
            }
            
            .contract-text { 
              margin-top: 20px; 
              page-break-before: always; 
            }
            
            .contract-text p { 
              margin-bottom: 8px; 
              text-align: justify; 
              font-size: 11px; 
              line-height: 1.4;
            }
            
            .contract-text h4 { 
              font-size: 12px; 
              font-weight: 700; 
              margin: 15px 0 8px 0; 
              text-transform: uppercase;
              color: #5b6cf6;
            }
            
            .signatures { 
              margin-top: 30px; 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 40px; 
              page-break-inside: avoid;
            }
            
            .signature { 
              text-align: center;
              padding: 15px;
              background: #f8fafc;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            
            .signature::before {
              content: '';
              display: block;
              width: 120px;
              height: 1px;
              background: #5b6cf6;
              margin: 0 auto 10px;
            }
            
            .signature p { 
              font-weight: 700; 
              margin: 8px 0;
              color: #1e293b;
              font-size: 12px;
            }
            
            .signature small { 
              font-size: 10px; 
              color: #64748b;
            }
            
            .witnesses { 
              margin-top: 30px; 
              page-break-inside: avoid;
              background: #f8fafc;
              padding: 20px;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            
            .witnesses h4 { 
              font-weight: 700; 
              margin-bottom: 15px;
              color: #1e293b;
              font-size: 14px;
              text-align: center;
            }
            
            .witness-grid { 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 20px; 
            }
            
            .witness p {
              margin: 8px 0;
              font-size: 11px;
              color: #374151;
              border-bottom: 1px solid #cbd5e1;
              padding-bottom: 4px;
            }
            
            .page-number { 
              text-align: center; 
              font-size: 10px; 
              color: #64748b;
              margin: 15px 0;
              padding: 8px;
              background: #f1f5f9;
              border-radius: 15px;
              font-weight: 600;
              page-break-after: always;
            }
            
            .page-break { 
              page-break-before: always; 
            }
            
            @media print { 
              body { 
                margin: 0; 
                padding: 10px;
                background: white;
              } 
              .page-break { 
                page-break-before: always; 
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-SsgYwo2axmWl1o4wCrBpnmMaBsRuIz.png" alt="RINNOVARE Logo" class="logo" />
            <div class="company-title">RINNOVARE AMBIENTES PLANEJADOS LTDA ME</div>
            <div class="company-info">
              <p><strong>CNPJ:</strong> 24.672.663/0001-10</p>
              <p><strong>Endereço:</strong> ALAMEDA YAYA, 1506 - JARDIM AIDA – GUARULHOS/SP</p>
              <p><strong>Telefones:</strong> (11) 97878-5853 / (11) 96037-5922</p>
              <p><strong>Website:</strong> www.rinnovareplanejados.com.br</p>
              <p><strong>E-mail:</strong> financeiro.rinnovare@gmail.com</p>
            </div>
          </div>

          <div class="contract-header">
            <div class="contract-number">CONTRATO N.º ${contract.number}</div>
          </div>

          <div class="section">
            <h3>DADOS DO CONTRATO</h3>
            <div class="data-grid">
              <div class="data-item"><strong>Número:</strong> ${contract.number}</div>
              <div class="data-item"><strong>Data:</strong> ${formatDate(contract.contractDate)}</div>
              <div class="data-item"><strong>Tipo:</strong> ${contract.contractType === "imediata" ? "IMEDIATA" : "FUTURA"}</div>
              <div class="data-item"><strong>Valor Total:</strong> ${formatCurrency(contract.contractValue)}</div>
              ${contract.contractOrigin ? `<div class="data-item"><strong>Origem:</strong> ${contract.contractOrigin.toUpperCase()}</div>` : ""}
              ${contract.contractCaptador ? `<div class="data-item"><strong>Captador(a):</strong> ${contract.contractCaptador}</div>` : ""}
            </div>
          </div>

          <div class="section">
            <h3>DADOS DO CLIENTE</h3>
            <div class="data-grid">
              <div class="data-item"><strong>Nome:</strong> ${contract.clientName}</div>
              <div class="data-item"><strong>CPF/CNPJ:</strong> ${contract.clientCpfCnpj}</div>
              <div class="data-item"><strong>E-mail:</strong> ${contract.clientEmail || ""}</div>
              <div class="data-item"><strong>Telefone:</strong> ${contract.clientPhone}</div>
              ${contract.clientPhone2 ? `<div class="data-item"><strong>Telefone 2:</strong> ${contract.clientPhone2}</div>` : ""}
              ${contract.clientCep ? `<div class="data-item"><strong>CEP:</strong> ${contract.clientCep}</div>` : ""}
              <div class="data-item"><strong>Endereço:</strong> ${contract.clientAddress}</div>
              <div class="data-item"><strong>Número:</strong> ${contract.clientNumber || ""}</div>
              <div class="data-item"><strong>Cidade:</strong> ${contract.clientCity}</div>
            </div>
          </div>

          ${
            contract.contractDescription
              ? `
          <div class="section">
            <h3>DESCRIÇÃO DO PROJETO</h3>
            <p style="white-space: pre-line; font-size: 11px;">${contract.contractDescription}</p>
          </div>
          `
              : ""
          }

          ${
            contract.paymentMethods && contract.paymentMethods.length > 0
              ? `
          <div class="section">
            <h3>FORMAS DE PAGAMENTO</h3>
            ${contract.paymentMethods
              .map(
                (payment) => `
              <div class="payment-item">
                <div class="data-grid">
                  <div><strong>Valor:</strong> R$ ${payment.value}</div>
                  <div><strong>Forma:</strong> ${payment.type}</div>
                  ${payment.date ? `<div><strong>Data:</strong> ${payment.date}</div>` : ""}
                  ${payment.notes ? `<div><strong>Obs:</strong> ${payment.notes}</div>` : ""}
                </div>
              </div>
            `,
              )
              .join("")}
          </div>
          `
              : ""
          }

          ${
            contract.hasBrindes && contract.brindesDescription
              ? `
          <div class="section">
            <h3>BRINDES</h3>
            <p style="white-space: pre-line; font-size: 11px;">${contract.brindesDescription}</p>
          </div>
          `
              : ""
          }

          ${
            contract.contractNotes
              ? `
          <div class="section">
            <h3>OBSERVAÇÕES</h3>
            <p style="white-space: pre-line; font-size: 11px;">${contract.contractNotes}</p>
          </div>
          `
              : ""
          }

           
          <div class="contract-text page-break">
            <p><strong>CONTRATADA:</strong> RINNOVARE AMBIENTES PLANEJADOS LTDA ME, pessoa jurídica de direito privado, devidamente inscrita no CNPJ/ME sob o nº 24.672.663/0001-10, com sede na Alameda Yaya nº 1506, bairro Jardim Aida – Guarulhos/SP – CEP: 07060-000.</p>
            
            <p><strong>CONTRATANTE:</strong> O Cliente que se encontra qualificado na folha de rosto que faz parte e integra este contrato.</p>
            
            <p>Prezado(a) Cliente, solicitamos que leia atentamente este contrato, cujo conteúdo é de fundamental importância para ambas as partes, a fim de assegurarmos um relacionamento pautado na confiança, transparência e clareza de direitos e obrigações.</p>
            
            <p>Pelo presente instrumento particular de contrato de compra e venda, que abrange a elaboração de projeto, transporte, montagem e garantia, as partes acima qualificadas, livres de quaisquer vícios de vontade e em comum acordo estabelecem o que segue:</p>

            <h4>CLAUSULA PRIMEIRA - PARTES CONTRATANTES</h4>
            <p>Não serão aceitos acordos verbais com os vendedores, tampouco serão admitidas rasuras neste contrato.</p>
            <p>1.2 Integra o presente contrato exclusivamente o fornecimento dos móveis planejados constantes do projeto inicial, confirmado por meio do projeto executivo, devidamente discriminado na folha de rosto deste instrumento. A CONTRATADA se obriga a fornecer, única e exclusivamente, o que estiver especificado na referida folha de rosto, pelo valor estabelecido neste contrato.</p>

            <h4>CLAUSULA SEGUNDA - DO OBJETO</h4>
            <p>2.1 A CONTRATADA obriga-se a fornecer ao CONTRATANTE, mediante venda, móveis planejados fabricados sob encomenda, os quais serão montados nos ambientes especificados na folha de rosto, que integra o presente contrato.</p>
            <p>2.2 A CONTRATADA compromete-se a cumprir, com exclusividade, os prazos estabelecidos neste contrato para a execução do projeto, transporte, entrega e montagem dos móveis objeto deste instrumento, bem como para o atendimento de eventuais garantias relativas a defeitos de fabricação, transporte e/ou montagem.</p>
            <p>2.3 Resta claro que o objeto deste contrato é o projeto executado e não, única e exclusivamente a compra e venda das peças que se incluem nele meramente ilustrativas e que consta no esboço, tais como, mas não se limitando, a enfeites, eletrodomésticos, eletroeletrônicos, granitos, metais, colchões, churrasqueiras, etc.</p>
            <div class="page-number">Página 2 / 10</div>

            <h4 class="page-break">CLAUSULA TERCEIRA - DO PROJETO</h4>
            <p>3.1 O CONTRATANTE declara, por meio deste instrumento, que recebeu e aprovou o esboço do projeto apresentado no ato da assinatura deste contrato, tendo sido devidamente informado, pelo consultor projetista e por meio do mostruário da loja, acerca de todas as peças, sua origem, especificações técnicas e quantidades utilizadas. Afirma, ainda, não possuir quaisquer dúvidas quanto ao material, cor, acabamento, modelo ou quantidade especificados, conforme descrito na folha de rosto, que integra o presente contrato.</p>
            <p>3.2 O agendamento da medição técnica, etapa indispensável para a elaboração do projeto executivo, será realizado no prazo máximo de 5 (cinco) dias úteis após o preenchimento e assinatura do termo de autorização pelo CONTRATANTE, o qual deverá ser entregue ao projetista responsável pela venda ou, na sua ausência, ao gerente da loja, acompanhado de fotos do local que comprovem as condições necessárias para a execução da medição, sob pena de não aprovação do agendamento da medição pela CONTRATADA, até que o local e a documentação estejam aptos para execução dessa etapa.</p>
            <p>3.2.1 Esse procedimento somente será iniciado após a confirmação do pagamento mínimo de 25% (vinte e cinco por cento) do valor total do contrato, bem como dos demais pagamentos definidos na folha de rosto, conforme negociação realizada no ato da compra.</p>
            <p>3.2.3 Em caso de não comparecimento do CONTRATANTE no local agendado, ocasionando atraso no cronograma, será cobrada taxa de R$ 200,00 (duzentos reais) para reagendamento da medição, com emissão automática de título de cobrança em nome do CONTRATANTE, cujo pagamento deverá ser efetuado antes da nova data de agendamento, nas condições acordadas entre as partes.</p>
            <p>3.3 Os dados coletados na medição técnica compreendem as extensões das paredes, alturas de pé-direito, cotas de portas, janelas e demais aberturas, bem como a localização de pontos elétricos e hidráulicos. Fica excluída da responsabilidade da CONTRATADA qualquer divergência de ângulos de parede, desníveis ou outras imperfeições que não possam ser corrigidas e/ou plenamente acompanhadas pelos móveis no momento da instalação.</p>
            <p>3.4 Concluída a medição técnica, o CONTRATANTE disporá do prazo de 10 (dez) dias úteis para revisão e ajuste técnico do projeto, bem como para assinatura do projeto executivo.</p>
            <p>3.4.1 Durante o período de revisão e ajuste técnico, o CONTRATANTE poderá efetuar alterações no projeto inicial, sendo este o último momento para promover quaisquer modificações conforme suas necessidades. Após a consolidação dessas alterações, o CONTRATANTE deverá assinar a autorização para a confecção do projeto executivo.</p>
            <p>Declaro que li e entendi a cláusula acima: ___________________________________________</p>
            <p>3.5 Após a conclusão da medição técnica, o CONTRATANTE será convidado a comparecer à loja para assinatura do Projeto Executivo Final, que reunirá todas as informações técnicas necessárias para a produção e montagem dos móveis.</p>
            <div class="page-number">Página 3 / 10</div>

            <p class="page-break">3.5.1 Caso o CONTRATANTE solicite alterações no Projeto Executivo Final, será cobrada taxa correspondente a 2% (dois por cento) do valor total do projeto, a ser quitada no ato da solicitação. Após esta etapa, não serão permitidas novas modificações, incluindo mudanças estruturais no imóvel, tais como rebaixamento de gesso, alterações de alvenaria, instalação ou modificação de tampos de granito, ajustes elétricos ou hidráulicos.</p>
            <p>3.5.2 Caso ocorram alterações estruturais após essa fase, será necessária a adequação do projeto, o que poderá acarretar dilação nos prazos de entrega e eventual reajuste de custos.</p>
            <p>Declaro que li e entendi a cláusula acima: ___________________________________________</p>
            <p>3.6 Os fornecedores de matéria-prima, bem como o departamento técnico da CONTRATADA (abrangendo profissionais de medição, finalização de projetos e montagem), encerram suas atividades anualmente em 20 de dezembro, retornando em 16 de janeiro. Durante esse período, os prazos para agendamento de medições, autorizações e assinaturas do projeto final ficam automaticamente suspensos, sendo retomados após o retorno das atividades.</p>

            <h4>CLAUSULA QUARTA - DOS PAGAMENTOS</h4>
            <p>4.1 O não pagamento, na data de vencimento, de qualquer parcela relativa à presente venda, ou o descumprimento de qualquer cláusula deste contrato, colocará o CONTRATANTE em mora de pleno direito, independentemente de interpelação, notificação ou protesto. Nessas hipóteses, a posse direta dos bens vendidos, bem como de seus pertences e acessórios, será considerada precária e ilegítima. A CONTRATADA poderá, então, exigir a reintegração de posse ou promover a execução do contrato, considerando vencidas antecipadamente todas as parcelas ajustadas.</p>
            <p>4.2 Em caso de inadimplência ou sustação de pagamento, por qualquer motivo, serão imediatamente suspensos, sem necessidade de aviso prévio, todos os serviços da CONTRATADA, incluindo mão de obra, entrega de produtos, brindes, assistência técnica e reposição de peças em garantia. Nessa hipótese, o contrato será considerado vencido em sua totalidade, constituindo-se título executivo extrajudicial.</p>
            <p>4.3 O CONTRATANTE autoriza a CONTRATADA a realizar análise de crédito junto a instituições financeiras, podendo a execução do pedido ser suspensa, se necessário, sem prévia justificativa. Os pagamentos realizados por cheque ou mediante fornecimento de dados pessoais poderão ser repassados, respeitada a LGPD, a instituições financeiras vinculadas à CONTRATADA.</p>
            <p>4.4 A CONTRATADA reserva-se o direito de cancelar o presente contrato caso sejam constatadas irregularidades ou divergências de valores que possam lhe causar prejuízo financeiro, inviabilidade técnica de instalação ou outras circunstâncias que comprometam a estabilidade do negócio, sem qualquer ônus para as partes.</p>
            <div class="page-number">Página 4 / 10</div>

            <p class="page-break">4.5 Desistência ou Devolução: Por se tratar de produtos confeccionados sob encomenda e de forma exclusiva para o local projetado, não será possível a devolução, desistência, rescisão ou resilição deste contrato.</p>
            <p>Caso ocorra desistência antes da fabricação, o CONTRATANTE será responsável pelo pagamento de indenização nos seguintes percentuais:</p>
            <p>20% do valor global do contrato, se o cancelamento ocorrer antes da medição técnica;</p>
            <p>30% do valor global do contrato, se o cancelamento ocorrer após a medição técnica.</p>
            <p>4.5.1 Disposições sobre o cancelamento: Quando o CONTRATANTE manifestar interesse em cancelar o pedido, será formalizado distrato contratual. A CONTRATADA poderá emitir boleto para pagamento da multa, com vencimento em até 15 (quinze) dias corridos a contar da manifestação de cancelamento, ou descontar o valor da multa do montante a ser restituído.</p>
            <p>Caso haja restituição parcelada, o reembolso seguirá a mesma periodicidade das parcelas pagas, resguardando-se o direito da CONTRATADA de reter taxas e juros incidentes sobre pagamentos realizados através de financeira ou por cartão de débito, crédito e cheques.</p>
            <p>4.5.2 Do Cancelamento Parcial do Pedido: Quando o CONTRATANTE manifestar interesse em cancelar parcialmente o pedido, será formalizado distrato contratual. A CONTRATADA poderá emitir boleto para pagamento da multa, com vencimento em até 15 (quinze) dias corridos a contar da manifestação de cancelamento, ou descontar o valor da multa do montante a ser restituído.</p>
            <p>Caso haja restituição parcelada, o reembolso seguirá a mesma periodicidade das parcelas pagas, resguardando-se o direito da CONTRATADA de reter taxas e juros incidentes sobre pagamentos realizados através de financeira ou por cartão de débito, crédito e cheques.</p>
            <p>4.6 Das Penalidades: Havendo prejuízo à CONTRATADA junto a empresas operadoras de cartão ou mesmo em ações paralelo as alçadas legais do mercado brasileiro (como por exemplo: rede sociais, sites de internet e etc), por parte do CONTRATANTE fora deste contrato a CONTRATADA atribui uma penalidade de até 10 salários-mínimos, mais as custas processuais à CONTRATANTE a título de prejuízos à sua imagem e interferência em seus negócios.</p>
            <p>4.7 Por se tratar de bens confeccionados sob medida, personalizados e de acordo com especificações individuais do CONTRATANTE, não se aplica o direito de arrependimento previsto no art. 49 do Código de Defesa do Consumidor, sendo a rescisão contratual regulada exclusivamente pelas disposições deste contrato.</p>
            <p>4.8 Além das multas previstas para rescisão, em caso de inadimplemento ou descumprimento de obrigações pelo CONTRATANTE, a CONTRATADA poderá exigir indenização complementar pelos prejuízos efetivamente comprovados, incluindo lucros cessantes, custos operacionais e despesas administrativas.</p>
            <div class="page-number">Página 5 / 10</div>

            <h4 class="page-break">CLAUSULA QUINTA - DO PRAZO DE ENTREGA</h4>
            <p>5.1 O prazo de entrega dos produtos é de 50 (cinquenta) dias úteis, contados a partir da assinatura do Projeto Executivo Final. Esse prazo poderá ser antecipado ou prorrogado por até 15 (quinze) dias úteis, em razão de fatores externos, tais como pandemias, epidemias, paralisação de fábrica, férias coletivas, sinistro de transporte ou outros eventos que impeçam o cumprimento das obrigações por período igual ou superior a 15 (quinze) dias e que não dependam da CONTRATADA.</p>
            <p>Declaro que li e entendi a cláusula acima: ___________________________________________</p>
            <p>5.1.1 Não serão contabilizados como dias úteis o período compreendido entre 20 de dezembro e 15 de janeiro, correspondente às férias coletivas de final de ano do setor industrial.</p>
            <p>5.2 O CONTRATANTE concorda com a possibilidade de dilação ou antecipação do prazo de entrega em casos fortuitos ou de força maior, como falta de matéria-prima, greves, eventos climáticos severos, guerras, epidemias, pandemias, férias coletivas, acidentes ou paradas inesperadas de produção e transporte. Nessas hipóteses, não haverá caracterização de descumprimento contratual, devendo as partes ajustar novo prazo de entrega.</p>
            <p>5.3 Peças Especiais: Considera-se peça especial qualquer produto fora dos padrões de medidas comercializados pelo fornecedor indicado na folha de rosto. Para essas peças, o prazo de entrega será de até 60 (sessenta) dias úteis, tanto para entrega normal quanto para peças cobertas por garantia.</p>
            <p>5.4 Entrega de Brindes: Quando houver promoção que conceda brindes, o prazo para entrega será de até 30 (trinta) dias úteis após a conclusão da instalação dos produtos adquiridos, contado a partir da assinatura do termo de conclusão (check-out) da montagem.</p>
            <p>Declaro que li e entendi a cláusula acima: ___________________________________________</p>
            <p>5.5 ENTREGA DE PRODUTOS DE MOSTRUÁRIOS: Quando houver venda de produtos do showroom da CONTRATADA, ou seja, mostruários com preços reduzidos, serão entregues no estado em que foram vistoriados pelo CONTRATANTE.</p>
            <p>5.5.1 Os produtos ofertados do showroom não terão direito a garantia e/ou assistência técnica de montagem. Os produtos serão devidamente desmontados de nosso showroom e entregues no prazo normal de entrega estipulado neste instrumento.</p>
            <p>5.5.2 A CONTRATADA não se responsabiliza por vícios, diferenças de tonalidades ou qualquer tipo de defeito apresentado. Por se tratar de peças de mostruário não existe a garantia do produto</p>
            <div class="page-number">Página 6 / 10</div>

            <p class="page-break">5.5.3 Ocorrendo a venda de mostruários e houver produtos agregados tais como, mas não se limitando a eletrodomésticos, granito-mármore, torneiras, objetos de decoração e outros, somente serão de direito do CONTRATANTE os produtos descritos na folha de rosto sendo que, eventuais AJUSTES (de medidas, voltagem, ou de qualquer natureza) de materiais agregados correrão por conta do CONTRATANTE.</p>
            <p>5.6 TRANSPORTE E ENTREGA NO LOCAL: O Produto será entregue em dias úteis e dentro do horário comercial, via transportadora especializada e definida exclusivamente pela CONTRATADA.</p>
            <p>5.6.1 Não integra a contratação o içamento de produtos. Caso algum item não possa ser entregue por dificuldades de acesso ao imóvel, as despesas adicionais correrão por conta exclusiva do CONTRATANTE. A responsabilidade da CONTRATADA limita-se à entrega por meios convencionais (escadas, elevadores, rampas). Quaisquer meios extraordinários deverão ser providenciados e custeados pelo CONTRATANTE.</p>
            <p>5.7 As entregas serão realizadas de segunda a sexta-feira, no turno da manhã (09h00 às 12h00) ou no turno da tarde (13h00 às 17h00).</p>
            <p>5.7.1 A CONTRATADA entrará em contato com o CONTRATANTE para agendamento da entrega, sendo possível optar, uma única vez, por um dos períodos indicados.</p>
            <p>5.8 Em caso de eventos alheios à vontade da CONTRATADA, tais como falta de insumos, greves, desastres naturais, pandemias, atrasos logísticos de fornecedores, férias coletivas ou quaisquer circunstâncias que afetem a produção/entrega, os prazos de execução e entrega serão automaticamente prorrogados pelo tempo necessário à regularização, sem caracterização de mora ou inadimplemento.

            <h4>CLAUSULA SEXTA - DA INSTALAÇÃO DOS MÓVEIS</h4>
            <p>6.1 A CONTRATADA se isenta de quaisquer responsabilidades caso o CONTRATANTE altere as medidas e locais dos pontos hidráulicos e elétricos, pedras de mármores e granitos da cozinha, banheiros, lavabos, lavanderias e churrasqueiras, valendo também para alterações de medidas de paredes, rodapés, construções de paredes ou quebra delas ou quaisquer tipos de reformas gerais, alterações de gesso, construções de sancas, molduras, rebaixo ou aumento da altura do teto, valendo também para medidas de eletrodomésticos e eletroeletrônicos de quaisquer ambientes (informado pelo CONTRATANTE), após confirmação das medidas reais dos ambientes e assinaturas dos projetos executivos (finais) aqui adquiridos na folha de rosto deste contrato.</p>
            <p>6.1.1 O CONTRATANTE deve acompanhar ou indicar seu preposto para acompanhar as etapas da entrega, montagem e acabamento do produto, bem como assinatura do check-out. Na ausência, ocorrerá a anuência tácita de todos os serviços executados, caso o mesmo não adote este procedimento.</p>
            <p>6.2 Após a entrega, será agendada a montagem em até 10 (dez) dias úteis e será somente iniciada a montagem após os locais a serem montados estarem totalmente livres.</p>
            <div class="page-number">Página 7 / 10</div>

            <p class="page-break">6.3 A montagem dos móveis e a instalação serão realizadas por profissionais designados pela CONTRATADA com prazo médio de 3 (três) dias úteis por ambiente (prazo de montagem dependerá da quantidade de ambientes e do grau de dificuldade de instalação), em horários e dias comerciais entre 09h00min e 17h00min, agendados antecipadamente, podendo estes serem modificados de acordo com as normas de prestação de serviço do condomínio referido.</p>
            <p>6.4 O projeto em questão NÃO inclui instalações de qualquer natureza exceto a instalação do móvel em si (excluem-se, pois, a colocação de tomadas, encanamentos, varais, espelhos, acessórios e metais de banheiros, quadros etc).</p>
            <p>6.5 Havendo necessidade de prorrogação involuntária do prazo de montagem por motivo de caso fortuito ou força maior, a CONTRATADA comunicará o CONTRATANTE antes do término do prazo originalmente previsto.</p>
            <p>6.6 Alterações no projeto, modelo, material ou acabamento somente poderão ser realizadas mediante consulta ao projetista responsável e aprovação da gerência.</p>
            <p>6.7 Caso o projeto aprovado seja modificado a pedido do CONTRATANTE, a solicitação deverá ser formalizada por escrito ou por e-mail, aprovada pelo departamento técnico, e poderá gerar cobrança adicional pela diferença de preço, com emissão de título correspondente.</p>
            <p>6.8 Considerar-se-á aceita a entrega e/ou instalação caso o CONTRATANTE, devidamente comunicado, não apresente reclamação formal em até 5 (cinco) dias úteis da conclusão dos serviços. Após este prazo, presumir-se-á que os bens foram entregues em conformidade.</p>
            <p>6.9 O CONTRATANTE se obriga a realizar o acabamento completo com revestimento cerâmico (azulejos ou similares) até o teto na área da cozinha, banheiro, lavanderia ou demais áreas onde os móveis planejados serão instalados. O objetivo é evitar desníveis entre o início e o término das instalações, que possam ocorrer caso o revestimento seja aplicado apenas parcialmente, por economia de materiais, comprometendo a perfeita fixação e estética do mobiliário.</p>
            <p>Na hipótese de o CONTRATANTE não ter concluído esse acabamento até a data da montagem, a CONTRATADA poderá, a seu critério, prosseguir com a instalação, ficando o CONTRATANTE ciente de que eventuais ajustes e diferenças de nível não serão de responsabilidade da CONTRATADA.</p>
            <p>A CONTRATADA recomenda, ainda, que eventuais revestimentos adicionais ou de acabamento sejam previstos no projeto, informados previamente pelo CONTRATANTE e aplicados somente após a montagem dos móveis planejados, limitando-se às áreas molhadas ou revestidas e, sem interferir nos módulos instalados.</p>

            <h4>CLAUSULA SÉTIMA – DA ASSISTÊNCIA TÉCNICA E GARANTIA</h4>
            <p>7.1 A solicitação de garantia deverá ocorrer quando verificados defeitos de fabricação, extravio de peças, peças faltantes ou vícios de instalação. Nesses casos, será agendada visita de vistoria, acompanhada de supervisor técnico, para diagnóstico no prazo máximo de 7 (sete) dias úteis a contar da comunicação formal à CONTRATADA. Constatado o defeito, a substituição será realizada em prazo de 7 (sete) a 40 (quarenta) dias úteis, restrita à peça danificada.</p>
            <div class="page-number">Página 8 / 10</div>

            <p class="page-break">7.2 A responsabilidade por danos aos móveis adquiridos que não decorram de uso normal, bem como danos ocasionados por terceiros (pedreiros, marceneiros, encanadores, entre outros) que atuem no imóvel, é exclusiva do CONTRATANTE.</p>
            <p>7.3 Retorno de Instalação: Caso seja necessário retorno da equipe de montagem por motivos não atribuíveis à CONTRATADA, tais como ajustes decorrentes de mau uso, instalação de acessórios não previstos, alterações realizadas por terceiros ou serviços complementares solicitados pelo CONTRATANTE, será cobrada taxa de visita no valor de R$ 250,00 (duzentos e cinquenta reais), podendo variar conforme a localidade.</p>
            <p>7.4 – Prazo de Garantia: A garantia legal é de 90 (noventa) dias a contar da entrega, sendo concedida, adicionalmente, garantia contratual de 1 (um) ano, contados da finalização da montagem, para defeitos de fabricação nos produtos especificados na folha de rosto, exceto em casos de mau uso ou quando o local de instalação se tornar inadequado.</p>
            <p>7.5 – Exclusões de Garantia: Não estão cobertos pela garantia: desgaste natural pelo uso; descoloração por ação do tempo, luminosidade ou variação de temperatura; diferenças de tonalidade; utilização em condições anormais; sobrecarga de peso; exposição a fogo, umidade ou água; infiltrações; uso de produtos abrasivos; maresia; ferrugem; fungos; ataque de cupins ou brocas; montagem ou desmontagem por pessoas não credenciadas pela CONTRATADA; e defeitos decorrentes de mau uso, a serem constatados mediante vistoria técnica(vide cláusula 8.1).</p>
            <p>7.6 O CONTRATANTE compromete-se a registrar eventuais reclamações ou solicitações diretamente junto ao SAC da CONTRATADA antes de efetuar publicações em plataformas públicas (tais como ReclameAqui, redes sociais, etc.). O descumprimento implicará em multa compensatória equivalente a até 20% do valor do contrato, sem prejuízo de indenização suplementar por danos à imagem.</p>

            <h4>CLAUSULA OITAVA - SAC - SERVIÇO DE ATENDIMENTO AO CLIENTE - AGENDAMENTO, POSIÇÃO DE ENTREGA, INSTALAÇÃO E ASSISTÊNCIA TÉCNICA</h4>
            <p>8.1 Em caso de dúvidas sobre o projeto, instalação ou quaisquer esclarecimentos necessários, o CONTRATANTE deverá entrar em contato com o consultor projetista responsável ou, se necessário, com o SAC da CONTRATADA.</p>
            <p>8.2 Instalação de Eletrodomésticos: Não integra este contrato a instalação de eletrodomésticos, devendo esta ser realizada exclusivamente pelo fabricante ou por assistência técnica autorizada. Quaisquer custos com instalação, peças adicionais ou acessórios necessários serão de responsabilidade do CONTRATANTE.</p>
            <p>8.3 Instalação de Mármore ou Granito: Quando esses materiais forem adquiridos da CONTRATADA, o prazo para entrega e instalação será de até 30 (trinta) dias úteis após a medição, que somente será realizada após a conclusão da montagem dos móveis nos respectivos ambientes.</p>
            <p>8.4 Características da Produção: Os móveis planejados são fabricados com base nas medições técnicas realizadas no local de instalação, seguindo os padrões de cor e acessórios especificados na folha de rosto do contrato.</p>
            <div class="page-number">Página 9 / 10</div>

            <p class="page-break">8.4.1 O CONTRATANTE declara-se ciente de que a produção e instalação podem gerar resíduos e pó, bem como demandar o uso de ferramentas elétricas no local, devido à variedade de equipamentos necessários para a instalação e ajustes de acabamento dos móveis planejados. A limpeza final da obra é de responsabilidade do CONTRATANTE.</p>
            <p>8.5 Retirada de Entulho e Desinstalação: A retirada de entulho, bem como a desinstalação de móveis, pias, tampos e demais objetos existentes, é de inteira responsabilidade do CONTRATANTE.</p>
            <p>8.5.1 Retirada de Entulho e Desinstalação: A retirada de entulho, bem como a desinstalação de móveis, pias, tampos e demais objetos existentes, é de inteira responsabilidade do CONTRATANTE.</p>
            <p>8.6 Recursos Necessários: O CONTRATANTE deverá fornecer vassoura, pá, sacos de lixo, energia elétrica, água e acesso a banheiro para uso da equipe de montagem.</p>
            <p>8.7 Proteção do Local de Instalação: É responsabilidade do CONTRATANTE proteger com material adequado, pisos, paredes e demais superfícies contra danos durante a instalação, especialmente em casos de pisos sensíveis, como madeira, laminado, porcelanato ou revestimentos especiais.</p>
            <p>8.8 Plantas Hidráulicas e Elétricas: O CONTRATANTE deverá disponibilizar plantas hidráulicas e elétricas ou indicar responsável técnico no momento da medição e da instalação, evitando perfurações indevidas. Na ausência dessas informações, a CONTRATADA não se responsabiliza por eventuais danos ao imóvel ou a móveis existentes.</p>
            <p>8.8.1 A CONTRATADA não realiza nem se responsabiliza por instalações elétricas ou hidráulicas. Eventuais vazamentos ou problemas decorrentes de tais serviços serão de responsabilidade exclusiva do CONTRATANTE.</p>
            <p>8.9 Contratação de Funcionários para Serviços Extras: É expressamente vedado contratar funcionários da CONTRATADA para a execução de serviços não previstos neste contrato. Caso o CONTRATANTE deseje instalação em finais de semana, tal condição deverá ser acordada no momento da compra e registrada no pedido.</p>

            <h4>CLAUSULA NONA – NOTIFICAÇÕES</h4>
            <p>9.1 Todas as comunicações e notificações entre as partes deverão ser realizadas por escrito, via e-mail cadastrado no contrato ou correspondência com aviso de recebimento (AR), não se admitindo comunicações verbais como meio de prova.</p>

            <h4>CLÁUSULA DÉCIMA – ELEIÇÃO DE FORO</h4>
            <p>10.1 Fica eleito o foro da Comarca da Capital do Estado de São Paulo, com exclusão de qualquer outro, por mais privilegiado que seja, para dirimir quaisquer dúvidas ou litígios oriundos do presente contrato.</p>
            <div class="page-number">Página 10 / 10</div>
          </div>

          <div class="signatures page-break">
            <div class="signature">
              <p>CONTRATADA</p>
              <small>RINNOVARE AMBIENTES PLANEJADOS LTDA ME</small>
            </div>
            <div class="signature">
              <p>CONTRATANTE</p>
              <small>${contract.number} - ${contract.clientName.toUpperCase()}</small>
            </div>
          </div>

          <div class="witnesses">
            <h4>Testemunhas:</h4>
            <div class="witness-grid">
              <div class="witness">
                <p>Nome: _________________________________</p>
                <p>RG: ___________________________________</p>
                <p>CPF: __________________________________</p>
              </div>
              <div class="witness">
                <p>Nome: _________________________________</p>
                <p>RG: ___________________________________</p>
                <p>CPF: __________________________________</p>
              </div>
            </div>
          </div>

          <p style="text-align: center; margin-top: 20px; font-weight: 600;">Local e data: ${new Date().toLocaleDateString("pt-BR")}</p>
        </body>
        </html>
      `

      // Create a new window for printing
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(pdfContent)
        printWindow.document.close()

        // Wait for content to load then print
        printWindow.onload = () => {
          printWindow.print()
          printWindow.close()
        }
      } else {
        // Fallback: create downloadable HTML file
        const blob = new Blob([pdfContent], { type: "text/html" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `contrato-${contract.number}-${contract.clientName.replace(/\s+/g, "-")}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("[v0] Erro ao gerar PDF:", error)
      alert("Erro ao gerar PDF. Tente novamente.")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Header />

      <div className="container mx-auto px-6 py-8 max-w-7xl space-y-8">
        <div className="flex items-center justify-between animate-in fade-in duration-700">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-left text-foreground">CONTRATOS</h1>
          </div>
          <Link href="/novo-contrato">
            <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <Plus className="mr-2 h-4 w-4" />
              Novo Contrato
            </Button>
          </Link>
        </div>

        <Navigation />

        <Card className="p-6 bg-card/50 backdrop-blur-sm border-0 shadow-lg animate-in slide-in-from-top duration-500 delay-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Buscar por cliente, número do contrato ou CPF/CNPJ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-0 bg-background/50 focus:bg-background transition-all duration-300 focus:shadow-md"
                />
              </div>
            </div>
            {showUserFilter && (
              <div className="md:w-64">
                <Select value={userFilter} onValueChange={setUserFilter}>
                  <SelectTrigger className="border-0 bg-background/50 focus:bg-background transition-all duration-300">
                    <SelectValue placeholder="Filtrar por usuário" />
                  </SelectTrigger>
                  <SelectContent className="border-0 bg-card/95 backdrop-blur-sm">
                    <SelectItem value="TODOS">TODOS</SelectItem>
                    {visibleUsers.map((user) => (
                      <SelectItem key={user} value={user}>
                        {user}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-0 shadow-lg animate-in slide-in-from-bottom duration-700 delay-300">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/50">
                  <TableHead className="font-semibold text-foreground">Nº Contrato</TableHead>
                  <TableHead className="font-semibold text-foreground">Cliente</TableHead>
                  <TableHead className="font-semibold text-foreground">Data</TableHead>
                  <TableHead className="font-semibold text-foreground">Tipo</TableHead>
                  <TableHead className="font-semibold text-foreground">Valor</TableHead>
                  <TableHead className="font-semibold text-foreground">Status</TableHead>
                  <TableHead className="font-semibold text-foreground">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContracts.length > 0 ? (
                  filteredContracts.map((contract, index) => (
                    <TableRow
                      key={contract.id}
                      className="hover:bg-muted/30 transition-colors duration-200 animate-in fade-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <TableCell className="font-medium text-primary">{contract.number}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{contract.clientName}</div>
                          <div className="text-sm text-muted-foreground">{contract.clientCpfCnpj}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(contract.contractDate)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize font-medium">
                          {contract.contractType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-primary">
                        {formatCurrency(contract.contractValue)}
                      </TableCell>
                      <TableCell>
                        {contract.statusDates && Object.keys(contract.statusDates).length > 0 ? (
                          <Badge className={`${getStatusColor(contract.contractStatus)} shadow-sm`}>
                            {getStatusLabel(contract.contractStatus)}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground border-dashed">
                            Aguardando Controle
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => generatePDF(contract)}
                            title="Gerar PDF"
                            className="hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteContract(contract.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <div className="space-y-3">
                        <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto" />
                        <p className="text-muted-foreground text-lg">
                          {contracts.length === 0
                            ? "Nenhum contrato encontrado. Crie seu primeiro contrato!"
                            : "Nenhum contrato corresponde aos filtros aplicados."}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {filteredContracts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom duration-700 delay-500">
            <Card className="p-6 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">{filteredContracts.length}</div>
                  <div className="text-sm text-muted-foreground font-medium">Contratos Encontrados</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-secondary/10 via-secondary/5 to-transparent border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-secondary/20 rounded-full">
                  <TrendingUp className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-secondary">
                    {formatCurrency(filteredContracts.reduce((sum, c) => sum + c.contractValue, 0))}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">Valor Total</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-accent/20 rounded-full">
                  <Calculator className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-accent">
                    {formatCurrency(
                      filteredContracts.reduce((sum, c) => sum + c.contractValue, 0) / filteredContracts.length,
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">Valor Médio</div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
