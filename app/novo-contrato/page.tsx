"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ContractStorage } from "@/lib/contract-storage"
import type { Contract } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import {
  UserCheck,
  FileSignature,
  StickyNote,
  Plus,
  Trash2,
  Save,
  X,
  CreditCard,
  FileText,
  Eye,
  Download,
} from "lucide-react"

interface PaymentMethod {
  id: string
  type: string
  value: string
  installments?: number
  date: string
  notes: string
}

export default function NovoContratoPage() {
  const router = useRouter()

  // Form state
  const [formData, setFormData] = useState({
    clientName: "",
    clientCpfCnpj: "",
    clientEmail: "",
    clientPhone: "",
    clientPhone2: "",
    clientCep: "",
    clientAddress: "",
    clientNumber: "",
    clientCity: "",
    contractNumber: ContractStorage.generateContractNumber(),
    contractDate: new Date().toISOString().split("T")[0],
    contractType: "",
    contractValue: "",
    contractOrigin: "",
    contractCaptador: "",
    contractDescription:
      "...COZINHA\nCaixas em MDP 15mm Branco TX\nFrentes em MDP 15mm \nPuxadores\nDobradiças sem amortecimento \nCorrediças telescópicas sem amortecimento",
    contractNotes: "",
    hasBrindes: false,
    brindesDescription: "",
  })

  const [totalValue, setTotalValue] = useState("")
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [newPaymentType, setNewPaymentType] = useState("")
  const [newPaymentValue, setNewPaymentValue] = useState("")
  const [newPaymentInstallments, setNewPaymentInstallments] = useState(1)
  const [newPaymentDate, setNewPaymentDate] = useState("")
  const [newPaymentNotes, setNewPaymentNotes] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const currentUser = { name: "Usuário Teste" }

  const handleInputChange = (field: string, value: string) => {
    if (field === "hasBrindes") {
      setFormData((prev) => ({
        ...prev,
        hasBrindes: value === "true",
        brindesDescription: value === "false" ? "" : prev.brindesDescription,
      }))
      return
    }

    if (field === "contractType" && value === "futura") {
      const futuraText =
        "...Declaro estar ciente de que, ao assumir o compromisso de venda programada, poderei solicitar a entrega dos móveis a qualquer momento, desde que o saldo devedor esteja integralmente quitado, seja à vista ou por meio de financiamento junto a instituição financeira ou operadora de cartão de crédito. Reconheço, ainda, que eventual financiamento acarretará a incidência de juros no ato de sua contratação, estando a aprovação sujeita à prévia análise de crédito."

      setFormData((prev) => ({
        ...prev,
        [field]: value,
        contractNotes: prev.contractNotes ? `${prev.contractNotes}\n\n${futuraText}` : futuraText,
      }))
      return
    }

    if (field === "contractType" && value === "imediata") {
      const futuraText =
        "...Declaro estar ciente de que, ao assumir o compromisso de venda programada, poderei solicitar a entrega dos móveis a qualquer momento, desde que o saldo devedor esteja integralmente quitado, seja à vista ou por meio de financiamento junto a instituição financeira ou operadora de cartão de crédito. Reconheço, ainda, que eventual financiamento acarretará a incidência de juros no ato de sua contratação, estando a aprovação sujeita à prévia análise de crédito."

      setFormData((prev) => ({
        ...prev,
        [field]: value,
        contractNotes: prev.contractNotes
          ? prev.contractNotes
              .replace(futuraText, "")
              .replace(/\n\n\n/g, "\n\n")
              .trim()
          : "",
      }))
      return
    }

    setFormData((prev) => ({ ...prev, [field]: value }))

    if (field === "clientCep" && value.replace(/\D/g, "").length === 8) {
      handleCepLookup(value)
    }
  }

  const addPaymentMethod = () => {
    console.log("[v0] Tentando adicionar forma de pagamento:", {
      newPaymentValue,
      newPaymentType,
      newPaymentDate,
    })

    if (!newPaymentValue || !newPaymentType || !newPaymentDate) {
      console.log("[v0] Campos obrigatórios não preenchidos")
      alert("Preencha todos os campos obrigatórios (Valor, Pagamento e Data)")
      return
    }

    const cleanValue = newPaymentValue.replace(/[^\d,]/g, "").replace(",", ".")
    const paymentValue = Number.parseFloat(cleanValue) || 0

    console.log("[v0] Valor processado:", paymentValue)

    const newPayment: PaymentMethod = {
      id: Date.now().toString(),
      type: newPaymentType,
      value: newPaymentValue, // Store original formatted value
      installments: newPaymentType.includes("parcelado") ? newPaymentInstallments : undefined,
      date: newPaymentDate,
      notes: newPaymentNotes,
    }

    console.log("[v0] Nova forma de pagamento:", newPayment)

    setPaymentMethods((prev) => [...prev, newPayment])

    // Reset form
    setNewPaymentType("")
    setNewPaymentValue("")
    setNewPaymentInstallments(1)
    setNewPaymentDate("")
    setNewPaymentNotes("")

    console.log("[v0] Forma de pagamento adicionada com sucesso")
  }

  const removePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((payment) => payment.id !== id))
  }

  const calculatePaymentTotal = () => {
    return paymentMethods.reduce((sum, payment) => {
      const cleanValue = payment.value.replace(/[^\d,]/g, "").replace(",", ".")
      return sum + (Number.parseFloat(cleanValue) || 0)
    }, 0)
  }

  const downloadPDF = async () => {
    try {
      // Dynamic import to avoid SSR issues
      const html2pdf = (await import("html2pdf.js")).default

      const element = document.getElementById("contract-preview")
      if (!element) return

      const opt = {
        margin: 0.5,
        filename: `Contrato_${formData.contractNumber}_${formData.clientName.replace(/\s+/g, "_")}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: "in",
          format: "a4",
          orientation: "portrait",
        },
      }

      await html2pdf().set(opt).from(element).save()
    } catch (error) {
      console.error("[v0] Error generating PDF:", error)
      alert("Erro ao gerar PDF. Tente novamente.")
    }
  }

  const ContractPreview = () => (
    <div id="contract-preview" className="max-w-4xl mx-auto p-8 bg-white text-black min-h-[800px] print:p-4">
      <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
        <div className="flex justify-center mb-4">
          <img
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-Nlsx3g2XcnixMB8SByWtzncXJiMpRh.png"
            alt="RINNOVARE Logo"
            className="h-16 w-auto"
          />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-gray-800">RINNOVARE AMBIENTES PLANEJADOS LTDA ME</h1>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <strong>CNPJ:</strong> 24.672.663/0001-10
          </p>
          <p>
            <strong>Endereço:</strong> ALAMEDA YAYA, 1506 - JARDIM AIDA – GUARULHOS/SP
          </p>
          <p>
            <strong>Telefones:</strong> (11) 97878-5853 / (11) 96037-5922
          </p>
          <p>
            <strong>Website:</strong> www.rinnovareplanejados.com.br
          </p>
          <p>
            <strong>E-mail:</strong> financeiro.rinnovare@gmail.com
          </p>
        </div>
        <div className="mt-6 p-3 bg-gray-100 rounded">
          <h2 className="text-xl font-bold text-gray-800">CONTRATO N.º {formData.contractNumber}</h2>
          <p className="text-sm text-gray-600 mt-1">Data: {formData.contractDate}</p>
        </div>
      </div>

      <div className="space-y-8 mb-8">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">DADOS DO CONTRATO</h3>
          <div className="space-y-2 text-sm">
            <p>
              <strong>Número:</strong> {formData.contractNumber}
            </p>
            <p>
              <strong>Data:</strong> {new Date(formData.contractDate).toLocaleDateString("pt-BR")}
            </p>
            <p>
              <strong>Tipo:</strong> {formData.contractType === "imediata" ? "IMEDIATA" : "FUTURA"}
            </p>
            <p>
              <strong>Origem:</strong> {formData.contractOrigin?.toUpperCase()}
            </p>
            {formData.contractCaptador && (
              <p>
                <strong>Captador(a):</strong> {formData.contractCaptador}
              </p>
            )}
            <p>
              <strong>Valor Total:</strong> R$ {totalValue || "0,00"}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">DADOS DO CLIENTE</h3>
          <div className="space-y-2 text-sm">
            <p>
              <strong>Nome:</strong> {formData.clientName}
            </p>
            <p>
              <strong>CPF/CNPJ:</strong> {formData.clientCpfCnpj}
            </p>
            <p>
              <strong>E-mail:</strong> {formData.clientEmail}
            </p>
            <p>
              <strong>Telefone:</strong> {formData.clientPhone}
            </p>
            {formData.clientPhone2 && (
              <p>
                <strong>Telefone 2:</strong> {formData.clientPhone2}
              </p>
            )}
            {formData.clientCep && (
              <p>
                <strong>CEP:</strong> {formData.clientCep}
              </p>
            )}
            <p>
              <strong>Endereço:</strong> {formData.clientAddress}
            </p>
            <p>
              <strong>Número:</strong> {formData.clientNumber}
            </p>
            <p>
              <strong>Cidade:</strong> {formData.clientCity}
            </p>
          </div>
        </div>

        {formData.contractDescription && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">
              DESCRIÇÃO DO PROJETO
            </h3>
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{formData.contractDescription}</p>
          </div>
        )}
      </div>

      {paymentMethods && paymentMethods.length > 0 && (
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">FORMAS DE PAGAMENTO</h3>
          <div className="space-y-3">
            {paymentMethods.map((payment, index) => (
              <div key={index} className="bg-white p-3 rounded border-l-4 border-blue-500">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm">
                  <p>
                    <strong>Valor:</strong> R$ {payment.value}
                  </p>
                  <p>
                    <strong>Forma:</strong> {payment.type}
                  </p>
                  <p>
                    <strong>Data:</strong> {payment.date}
                  </p>
                  {payment.notes && (
                    <p>
                      <strong>Obs:</strong> {payment.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {formData.hasBrindes && formData.brindesDescription && (
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">BRINDES</h3>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{formData.brindesDescription}</p>
        </div>
      )}

      {formData.contractNotes && (
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-4 text-gray-800 border-b-2 border-blue-500 pb-2">OBSERVAÇÕES</h3>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{formData.contractNotes}</p>
        </div>
      )}

      <div className="print:break-before-page mt-12 pt-8 border-t-2 border-gray-800">
        <div className="prose prose-sm max-w-none text-justify leading-relaxed">
          <p>
            <strong>CONTRATADA:</strong> RINNOVARE AMBIENTES PLANEJADOS LTDA ME, pessoa jurídica de direito privado,
            devidamente inscrita no CNPJ/ME sob o nº 24.672.663/0001-10, com sede na Alameda Yaya nº 1506, bairro Jardim
            Aida – Guarulhos/SP – CEP: 07060-000.
          </p>

          <p>
            <strong>CONTRATANTE:</strong> O Cliente que se encontra qualificado na folha de rosto que faz parte e
            integra este contrato.
          </p>

          <p>
            Prezado(a) Cliente, solicitamos que leia atentamente este contrato, cujo conteúdo é de fundamental
            importância para ambas as partes, a fim de assegurarmos um relacionamento pautado na confiança,
            transparência e clareza de direitos e obrigações.
          </p>

          <p>
            Pelo presente instrumento particular de contrato de compra e venda, que abrange a elaboração de projeto,
            transporte, montagem e garantia, as partes acima qualificadas, livres de quaisquer vícios de vontade e em
            comum acordo estabelecem o que segue:
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA PRIMEIRA - PARTES CONTRATANTES</h3>
          <p>Não serão aceitos acordos verbais com os vendedores, tampouco serão admitidas rasuras neste contrato.</p>
          <p>
            1.2 Integra o presente contrato exclusivamente o fornecimento dos móveis planejados constantes do projeto
            inicial, confirmado por meio do projeto executivo, devidamente discriminado na folha de rosto deste
            instrumento. A CONTRATADA se obriga a fornecer, única e exclusivamente, o que estiver especificado na
            referida folha de rosto, pelo valor estabelecido neste contrato.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA SEGUNDA - DO OBJETO</h3>
          <p>
            2.1 A CONTRATADA obriga-se a fornecer ao CONTRATANTE, mediante venda, móveis planejados fabricados sob
            encomenda, os quais serão montados nos ambientes especificados na folha de rosto, que integra o presente
            contrato.
          </p>
          <p>
            2.2 A CONTRATADA compromete-se a cumprir, com exclusividade, os prazos estabelecidos neste contrato para a
            execução do projeto, transporte, entrega e montagem dos móveis objeto deste instrumento, bem como para o
            atendimento de eventuais garantias relativas a defeitos de fabricação, transporte e/ou montagem.
          </p>
          <p>
            2.3 Resta claro que o objeto deste contrato é o projeto executado e não, única e exclusivamente a compra e
            venda das peças que se incluem nele meramente ilustrativas e que consta no esboço, tais como, mas não se
            limitando, a enfeites, eletrodomésticos, eletroeletrônicos, granitos, metais, colchões, churrasqueiras, etc.
          </p>

          <div className="text-center my-6 text-xs">Página 2 / 10</div>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA TERCEIRA - DO PROJETO</h3>
          <p>
            3.1 O CONTRATANTE declara, por meio deste instrumento, que recebeu e aprovou o esboço do projeto apresentado
            no ato da assinatura deste contrato, tendo sido devidamente informado, pelo consultor projetista e por meio
            do mostruário da loja, acerca de todas as peças, sua origem, especificações técnicas e quantidades
            utilizadas. Afirma, ainda, não possuir quaisquer dúvidas quanto ao material, cor, acabamento, modelo ou
            quantidade especificados, conforme descrito na folha de rosto, que integra o presente contrato.
          </p>

          <p>
            3.2 O agendamento da medição técnica, etapa indispensável para a elaboração do projeto executivo, será
            realizado no prazo máximo de 5 (cinco) dias úteis após o preenchimento e assinatura do termo de autorização
            pelo CONTRATANTE, o qual deverá ser entregue ao projetista responsável pela venda ou, na sua ausência, ao
            gerente da loja, acompanhado de fotos do local que comprovem as condições necessárias para a execução da
            medição, sob pena de não aprovação do agendamento da medição pela CONTRATADA, até que o local e a
            documentação estejam aptos para execução dessa etapa.
          </p>

          <p>
            3.2.1 Esse procedimento somente será iniciado após a confirmação do pagamento mínimo de 25% (vinte e cinco
            por cento) do valor total do contrato, bem como dos demais pagamentos definidos na folha de rosto, conforme
            negociação realizada no ato da compra.
          </p>

          <p>
            3.2.3 Em caso de não comparecimento do CONTRATANTE no local agendado, ocasionando atraso no cronograma, será
            cobrada taxa de R$ 200,00 (duzentos reais) para reagendamento da medição, com emissão automática de título
            de cobrança em nome do CONTRATANTE, cujo pagamento deverá ser efetuado antes da nova data de agendamento,
            nas condições acordadas entre as partes.
          </p>

          <p>
            3.3 Os dados coletados na medição técnica compreendem as extensões das paredes, alturas de pé-direito, cotas
            de portas, janelas e demais aberturas, bem como a localização de pontos elétricos e hidráulicos. Fica
            excluída da responsabilidade da CONTRATADA qualquer divergência de ângulos de parede, desníveis ou outras
            imperfeições que não possam ser corrigidas e/ou plenamente acompanhadas pelos móveis no momento da
            instalação.
          </p>

          <p>
            3.4 Concluída a medição técnica, o CONTRATANTE disporá do prazo de 10 (dez) dias úteis para revisão e ajuste
            técnico do projeto, bem como para assinatura do projeto executivo.
          </p>

          <p>
            3.4.1 Durante o período de revisão e ajuste técnico, o CONTRATANTE poderá efetuar alterações no projeto
            inicial, sendo este o último momento para promover quaisquer modificações conforme suas necessidades. Após a
            consolidação dessas alterações, o CONTRATANTE deverá assinar a autorização para a confecção do projeto
            executivo.
          </p>

          <div className="my-4">
            <p>Declaro que li e entendi a cláusula acima:</p>
            <div className="border-b border-gray-400 w-64 mt-4"></div>
          </div>

          <p>
            3.5 Após a conclusão da medição técnica, o CONTRATANTE será convidado a comparecer à loja para assinatura do
            Projeto Executivo Final, que reunirá todas as informações técnicas necessárias para a produção e montagem
            dos móveis.
          </p>

          <div className="text-center my-6 text-xs">Página 3 / 10</div>

          <p>
            3.5.1 Caso o CONTRATANTE solicite alterações no Projeto Executivo Final, será cobrada taxa correspondente a
            2% (dois por cento) do valor total do projeto, a ser quitada no ato da solicitação. Após esta etapa, não
            serão permitidas novas modificações, incluindo mudanças estruturais no imóvel, tais como rebaixamento de
            gesso, alterações de alvenaria, instalação ou modificação de tampos de granito, ajustes elétricos ou
            hidráulicos.
          </p>

          <p>
            3.5.2 Caso ocorram alterações estruturais após essa fase, será necessária a adequação do projeto, o que
            poderá acarretar dilação nos prazos de entrega e eventual reajuste de custos.
          </p>

          <div className="my-4">
            <p>Declaro que li e entendi a cláusula acima:</p>
            <div className="border-b border-gray-400 w-64 mt-4"></div>
          </div>

          <p>
            3.6 Os fornecedores de matéria-prima, bem como o departamento técnico da CONTRATADA (abrangendo
            profissionais de medição, finalização de projetos e montagem), encerram suas atividades anualmente em 20 de
            dezembro, retornando em 16 de janeiro. Durante esse período, os prazos para agendamento de medições,
            autorizações e assinaturas do projeto final ficam automaticamente suspensos, sendo retomados após o retorno
            das atividades.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA QUARTA - DOS PAGAMENTOS</h3>
          <p>
            4.1 O não pagamento, na data de vencimento, de qualquer parcela relativa à presente venda, ou o
            descumprimento de qualquer cláusula deste contrato, colocará o CONTRATANTE em mora de pleno direito,
            independentemente de interpelação, notificação ou protesto. Nessas hipóteses, a posse direta dos bens
            vendidos, bem como de seus pertences e acessórios, será considerada precária e ilegítima. A CONTRATADA
            poderá, então, exigir a reintegração de posse ou promover a execução do contrato, considerando vencidas
            antecipadamente todas as parcelas ajustadas.
          </p>

          <p>
            4.2 Em caso de inadimplência ou sustação de pagamento, por qualquer motivo, serão imediatamente suspensos,
            sem necessidade de aviso prévio, todos os serviços da CONTRATADA, incluindo mão de obra, entrega de
            produtos, brindes, assistência técnica e reposição de peças em garantia. Nessa hipótese, o contrato será
            considerado vencido em sua totalidade, constituindo-se título executivo extrajudicial.
          </p>

          <p>
            4.3 O CONTRATANTE autoriza a CONTRATADA a realizar análise de crédito junto a instituições financeiras,
            podendo a execução do pedido ser suspensa, se necessário, sem prévia justificativa. Os pagamentos realizados
            por cheque ou mediante fornecimento de dados pessoais poderão ser repassados, respeitada a LGPD, a
            instituições financeiras vinculadas à CONTRATADA.
          </p>

          <p>
            4.4 A CONTRATADA reserva-se o direito de cancelar o presente contrato caso sejam constatadas irregularidades
            ou divergências de valores que possam lhe causar prejuízo financeiro, inviabilidade técnica de instalação ou
            outras circunstâncias que comprometam a estabilidade do negócio, sem qualquer ônus para as partes.
          </p>

          <div className="text-center my-6 text-xs">Página 4 / 10</div>

          <p>
            4.5 Desistência ou Devolução: Por se tratar de produtos confeccionados sob encomenda e de forma exclusiva
            para o local projetado, não será possível a devolução, desistência, rescisão ou resilição deste contrato.
          </p>
          <p>
            Caso ocorra desistência antes da fabricação, o CONTRATANTE será responsável pelo pagamento de indenização
            nos seguintes percentuais:
          </p>
          <p>20% do valor global do contrato, se o cancelamento ocorrer antes da medição técnica;</p>
          <p>30% do valor global do contrato, se o cancelamento ocorrer após a medição técnica.</p>

          <p>
            4.5.1 Disposições sobre o cancelamento: Quando o CONTRATANTE manifestar interesse em cancelar o pedido, será
            formalizado distrato contratual. A CONTRATADA poderá emitir boleto para pagamento da multa, com vencimento
            em até 15 (quinze) dias corridos a contar da manifestação de cancelamento, ou descontar o valor da multa do
            montante a ser restituído.
          </p>
          <p>
            Caso haja restituição parcelada, o reembolso seguirá a mesma periodicidade das parcelas pagas,
            resguardando-se o direito da CONTRATADA de reter taxas e juros incidentes sobre pagamentos realizados
            através de financeira ou por cartão de débito, crédito e cheques.
          </p>

          <p>
            4.5.2 Do Cancelamento Parcial do Pedido: Quando o CONTRATANTE manifestar interesse em cancelar parcialmente
            o pedido, será formalizado distrato contratual. A CONTRATADA poderá emitir boleto para pagamento da multa,
            com vencimento em até 15 (quinze) dias corridos a contar da manifestação de cancelamento, ou descontar o
            valor da multa do montante a ser restituído.
          </p>
          <p>
            Caso haja restituição parcelada, o reembolso seguirá a mesma periodicidade das parcelas pagas,
            resguardando-se o direito da CONTRATADA de reter taxas e juros incidentes sobre pagamentos realizados
            através de financeira ou por cartão de débito, crédito e cheques.
          </p>

          <p>
            4.6 Das Penalidades: Havendo prejuízo à CONTRATADA junto a empresas operadoras de cartão ou mesmo em ações
            paralelo as alçadas legais do mercado brasileiro (como por exemplo: rede sociais, sites de internet e etc),
            por parte do CONTRATANTE fora deste contrato a CONTRATADA atribui uma penalidade de até 10 salários-mínimos,
            mais as custas processuais à CONTRATANTE a título de prejuízos à sua imagem e interferência em seus
            negócios.
          </p>

          <p>
            4.7 Por se tratar de bens confeccionados sob medida, personalizados e de acordo com especificações
            individuais do CONTRATANTE, não se aplica o direito de arrependimento previsto no art. 49 do Código de
            Defesa do Consumidor, sendo a rescisão contratual regulada exclusivamente pelas disposições deste contrato.
          </p>

          <p>
            4.8 Além das multas previstas para rescisão, em caso de inadimplemento ou descumprimento de obrigações pelo
            CONTRATANTE, a CONTRATADA poderá exigir indenização complementar pelos prejuízos efetivamente comprovados,
            incluindo lucros cessantes, custos operacionais e despesas administrativas.
          </p>

          <div className="text-center my-6 text-xs">Página 5 / 10</div>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA QUINTA - DO PRAZO DE ENTREGA</h3>
          <p>
            5.1 O prazo de entrega dos produtos é de 50 (cinquenta) dias úteis, contados a partir da assinatura do
            Projeto Executivo Final. Esse prazo poderá ser antecipado ou prorrogado por até 15 (quinze) dias úteis, em
            razão de fatores externos, tais como pandemias, epidemias, paralisação de fábrica, férias coletivas,
            sinistro de transporte ou outros eventos que impeçam o cumprimento das obrigações por período igual ou
            superior a 15 (quinze) dias e que não dependam da CONTRATADA.
          </p>

          <div className="my-4">
            <p>Declaro que li e entendi a cláusula acima:</p>
            <div className="border-b border-gray-400 w-64 mt-4"></div>
          </div>

          <p>
            5.1.1 Não serão contabilizados como dias úteis o período compreendido entre 20 de dezembro e 15 de janeiro,
            correspondente às férias coletivas de final de ano do setor industrial.
          </p>

          <p>
            5.2 O CONTRATANTE concorda com a possibilidade de dilação ou antecipação do prazo de entrega em casos
            fortuitos ou de força maior, como falta de matéria-prima, greves, eventos climáticos severos, guerras,
            epidemias, pandemias, férias coletivas, acidentes ou paradas inesperadas de produção e transporte. Nessas
            hipóteses, não haverá caracterização de descumprimento contratual, devendo as partes ajustar novo prazo de
            entrega.
          </p>

          <p>
            5.3 Peças Especiais: Considera-se peça especial qualquer produto fora dos padrões de medidas comercializados
            pelo fornecedor indicado na folha de rosto. Para essas peças, o prazo de entrega será de até 60 (sessenta)
            dias úteis, tanto para entrega normal quanto para peças cobertas por garantia.
          </p>

          <p>
            5.4 Entrega de Brindes: Quando houver promoção que conceda brindes, o prazo para entrega será de até 30
            (trinta) dias úteis após a conclusão da instalação dos produtos adquiridos, contado a partir da assinatura
            do termo de conclusão (check-out) da montagem.
          </p>

          <div className="my-4">
            <p>Declaro que li e entendi a cláusula acima:</p>
            <div className="border-b border-gray-400 w-64 mt-4"></div>
          </div>

          <p>
            5.5 ENTREGA DE PRODUTOS DE MOSTRUÁRIOS: Quando houver venda de produtos do showroom da CONTRATADA, ou seja,
            mostruários com preços reduzidos, serão entregues no estado em que foram vistoriados pelo CONTRATANTE.
          </p>

          <p>
            5.5.1 Os produtos ofertados do showroom não terão direito a garantia e/ou assistência técnica de montagem.
            Os produtos serão devidamente desmontados de nosso showroom e entregues no prazo normal de entrega
            estipulado neste instrumento.
          </p>

          <p>
            5.5.2 A CONTRATADA não se responsabiliza por vícios, diferenças de tonalidades ou qualquer tipo de defeito
            apresentado. Por se tratar de peças de mostruário não existe a garantia do produto
          </p>

          <div className="text-center my-6 text-xs">Página 6 / 10</div>

          <p>
            5.5.3 Ocorrendo a venda de mostruários e houver produtos agregados tais como, mas não se limitando a
            eletrodomésticos, granito-mármore, torneiras, objetos de decoração e outros, somente serão de direito do
            CONTRATANTE os produtos descritos na folha de rosto sendo que, eventuais AJUSTES (de medidas, voltagem, ou
            de qualquer natureza) de materiais agregados correrão por conta do CONTRATANTE.
          </p>

          <p>
            5.6 TRANSPORTE E ENTREGA NO LOCAL: O Produto será entregue em dias úteis e dentro do horário comercial, via
            transportadora especializada e definida exclusivamente pela CONTRATADA.
          </p>

          <p>
            5.6.1 Não integra a contratação o içamento de produtos. Caso algum item não possa ser entregue por
            dificuldades de acesso ao imóvel, as despesas adicionais correrão por conta exclusiva do CONTRATANTE. A
            responsabilidade da CONTRATADA limita-se à entrega por meios convencionais (escadas, elevadores, rampas).
            Quaisquer meios extraordinários deverão ser providenciados e custeados pelo CONTRATANTE.
          </p>

          <p>
            5.7 As entregas serão realizadas de segunda a sexta-feira, no turno da manhã (09h00 às 12h00) ou no turno da
            tarde (13h00 às 17h00).
          </p>

          <p>
            5.7.1 A CONTRATADA entrará em contato com o CONTRATANTE para agendamento da entrega, sendo possível optar,
            uma única vez, por um dos períodos indicados.
          </p>

          <p>
            5.8 Em caso de eventos alheios à vontade da CONTRATADA, tais como falta de insumos, greves, desastres
            naturais, pandemias, atrasos logísticos de fornecedores, férias coletivas ou quaisquer circunstâncias que
            afetem a produção/entrega, os prazos de execução e entrega serão automaticamente prorrogados pelo tempo
            necessário à regularização, sem caracterização de mora ou inadimplemento.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA SEXTA - DA INSTALAÇÃO DOS MÓVEIS</h3>
          <p>
            6.1 A CONTRATADA se isenta de quaisquer responsabilidades caso o CONTRATANTE altere as medidas e locais dos
            pontos hidráulicos e elétricos, pedras de mármores e granitos da cozinha, banheiros, lavabos, lavanderias e
            churrasqueiras, valendo também para alterações de medidas de paredes, rodapés, construções de paredes ou
            quebra delas ou quaisquer tipos de reformas gerais, alterações de gesso, construções de sancas, molduras,
            rebaixo ou aumento da altura do teto, valendo também para medidas de eletrodomésticos e eletroeletrônicos de
            quaisquer ambientes (informado pelo CONTRATANTE), após confirmação das medidas reais dos ambientes e
            assinaturas dos projetos executivos (finais) aqui adquiridos na folha de rosto deste contrato.
          </p>

          <p>
            6.1.1 O CONTRATANTE deve acompanhar ou indicar seu preposto para acompanhar as etapas da entrega, montagem e
            acabamento do produto, bem como assinatura do check-out. Na ausência, ocorrerá a anuência tácita de todos os
            serviços executados, caso o mesmo não adote este procedimento.
          </p>

          <p>
            6.2 Após a entrega, será agendada a montagem em até 10 (dez) dias úteis e será somente iniciada a montagem
            após os locais a serem montados estarem totalmente livres.
          </p>

          <div className="text-center my-6 text-xs">Página 7 / 10</div>

          <p>
            6.3 A montagem dos móveis e a instalação serão realizadas por profissionais designados pela CONTRATADA com
            prazo médio de 3 (três) dias úteis por ambiente (prazo de montagem dependerá da quantidade de ambientes e do
            grau de dificuldade de instalação), em horários e dias comerciais entre 09h00min e 17h00min, agendados
            antecipadamente, podendo estes serem modificados de acordo com as normas de prestação de serviço do
            condomínio referido.
          </p>

          <p>
            6.4 O projeto em questão NÃO inclui instalações de qualquer natureza exceto a instalação do móvel em si
            (excluem-se, pois, a colocação de tomadas, encanamentos, varais, espelhos, acessórios e metais de banheiros,
            quadros etc).
          </p>

          <p>
            6.5 Havendo necessidade de prorrogação involuntária do prazo de montagem por motivo de caso fortuito ou
            força maior, a CONTRATADA comunicará o CONTRATANTE antes do término do prazo originalmente previsto.
          </p>

          <p>
            6.6 Alterações no projeto, modelo, material ou acabamento somente poderão ser realizadas mediante consulta
            ao projetista responsável e aprovação da gerência.
          </p>

          <p>
            6.7 Caso o projeto aprovado seja modificado a pedido do CONTRATANTE, a solicitação deverá ser formalizada
            por escrito ou por e-mail, aprovada pelo departamento técnico, e poderá gerar cobrança adicional pela
            diferença de preço, com emissão de título correspondente.
          </p>

          <p>
            6.8 Considerar-se-á aceita a entrega e/ou instalação caso o CONTRATANTE, devidamente comunicado, não
            apresente reclamação formal em até 5 (cinco) dias úteis da conclusão dos serviços. Após este prazo,
            presumir-se-á que os bens foram entregues em conformidade.
          </p>

          <p>
            6.9 O CONTRATANTE se obriga a realizar o acabamento completo com revestimento cerâmico (azulejos ou
            similares) até o teto na área da cozinha, banheiro, lavanderia ou demais áreas onde os móveis planejados
            serão instalados. O objetivo é evitar desníveis entre o início e o término das instalações, que possam
            ocorrer caso o revestimento seja aplicado apenas parcialmente, por economia de materiais, comprometendo a
            perfeita fixação e estética do mobiliário.
          </p>
          <p>
            Na hipótese de o CONTRATANTE não ter concluído esse acabamento até a data da montagem, a CONTRATADA poderá,
            a seu critério, prosseguir com a instalação, ficando o CONTRATANTE ciente de que eventuais ajustes e
            diferenças de nível não serão de responsabilidade da CONTRATADA.
          </p>
          <p>
            A CONTRATADA recomenda, ainda, que eventuais revestimentos adicionais ou de acabamento sejam previstos no
            projeto, informados previamente pelo CONTRATANTE e aplicados somente após a montagem dos móveis planejados,
            limitando-se às áreas molhadas ou revestidas e, sem interferir nos módulos instalados.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA SÉTIMA – DA ASSISTÊNCIA TÉCNICA E GARANTIA</h3>
          <p>
            7.1 A solicitação de garantia deverá ocorrer quando verificados defeitos de fabricação, extravio de peças,
            peças faltantes ou vícios de instalação. Nesses casos, será agendada visita de vistoria, acompanhada de
            supervisor técnico, para diagnóstico no prazo máximo de 7 (sete) dias úteis a contar da comunicação formal à
            CONTRATADA. Constatado o defeito, a substituição será realizada em prazo de 7 (sete) a 40 (quarenta) dias
            úteis, restrita à peça danificada.
          </p>

          <div className="text-center my-6 text-xs">Página 8 / 10</div>

          <p>
            7.2 A responsabilidade por danos aos móveis adquiridos que não decorram de uso normal, bem como danos
            ocasionados por terceiros (pedreiros, marceneiros, encanadores, entre outros) que atuem no imóvel, é
            exclusiva do CONTRATANTE.
          </p>

          <p>
            7.3 Retorno de Instalação: Caso seja necessário retorno da equipe de montagem por motivos não atribuíveis à
            CONTRATADA, tais como ajustes decorrentes de mau uso, instalação de acessórios não previstos, alterações
            realizadas por terceiros ou serviços complementares solicitados pelo CONTRATANTE, será cobrada taxa de
            visita no valor de R$ 250,00 (duzentos e cinquenta reais), podendo variar conforme a localidade.
          </p>

          <p>
            7.4 – Prazo de Garantia: A garantia legal é de 90 (noventa) dias a contar da entrega, sendo concedida,
            adicionalmente, garantia contratual de 1 (um) ano, contados da finalização da montagem, para defeitos de
            fabricação nos produtos especificados na folha de rosto, exceto em casos de mau uso ou quando o local de
            instalação se tornar inadequado.
          </p>

          <p>
            7.5 – Exclusões de Garantia: Não estão cobertos pela garantia: desgaste natural pelo uso; descoloração por
            ação do tempo, luminosidade ou variação de temperatura; diferenças de tonalidade; utilização em condições
            anormais; sobrecarga de peso; exposição a fogo, umidade ou água; infiltrações; uso de produtos abrasivos;
            maresia; ferrugem; fungos; ataque de cupins ou brocas; montagem ou desmontagem por pessoas não credenciadas
            pela CONTRATADA; e defeitos decorrentes de mau uso, a serem constatados mediante vistoria técnica(vide
            cláusula 8.1).
          </p>

          <p>
            7.6 O CONTRATANTE compromete-se a registrar eventuais reclamações ou solicitações diretamente junto ao SAC
            da CONTRATADA antes de efetuar publicações em plataformas públicas (tais como ReclameAqui, redes sociais,
            etc.). O descumprimento implicará em multa compensatória equivalente a até 20% do valor do contrato, sem
            prejuízo de indenização suplementar por danos à imagem.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">
            CLAUSULA OITAVA - SAC - SERVIÇO DE ATENDIMENTO AO CLIENTE - AGENDAMENTO, POSIÇÃO DE ENTREGA, INSTALAÇÃO E
            ASSISTÊNCIA TÉCNICA
          </h3>
          <p>
            8.1 Em caso de dúvidas sobre o projeto, instalação ou quaisquer esclarecimentos necessários, o CONTRATANTE
            deverá entrar em contato com o consultor projetista responsável ou, se necessário, com o SAC da CONTRATADA.
          </p>

          <p>
            8.2 Instalação de Eletrodomésticos: Não integra este contrato a instalação de eletrodomésticos, devendo esta
            ser realizada exclusivamente pelo fabricante ou por assistência técnica autorizada. Quaisquer custos com
            instalação, peças adicionais ou acessórios necessários serão de responsabilidade do CONTRATANTE.
          </p>

          <p>
            8.3 Instalação de Mármore ou Granito: Quando esses materiais forem adquiridos da CONTRATADA, o prazo para
            entrega e instalação será de até 30 (trinta) dias úteis após a medição, que somente será realizada após a
            conclusão da montagem dos móveis nos respectivos ambientes.
          </p>

          <p>
            8.4 Características da Produção: Os móveis planejados são fabricados com base nas medições técnicas
            realizadas no local de instalação, seguindo os padrões de cor e acessórios especificados na folha de rosto
            do contrato.
          </p>

          <div className="text-center my-6 text-xs">Página 9 / 10</div>

          <p>
            8.4.1 O CONTRATANTE declara-se ciente de que a produção e instalação podem gerar resíduos e pó, bem como
            demandar o uso de ferramentas elétricas no local, devido à variedade de equipamentos necessários para a
            instalação e ajustes de acabamento dos móveis planejados. A limpeza final da obra é de responsabilidade do
            CONTRATANTE.
          </p>

          <p>
            8.5 Retirada de Entulho e Desinstalação: A retirada de entulho, bem como a desinstalação de móveis, pias,
            tampos e demais objetos existentes, é de inteira responsabilidade do CONTRATANTE.
          </p>

          <p>
            8.5.1 Retirada de Entulho e Desinstalação: A retirada de entulho, bem como a desinstalação de móveis, pias,
            tampos e demais objetos existentes, é de inteira responsabilidade do CONTRATANTE.
          </p>

          <p>
            8.6 Recursos Necessários: O CONTRATANTE deverá fornecer vassoura, pá, sacos de lixo, energia elétrica, água
            e acesso a banheiro para uso da equipe de montagem.
          </p>

          <p>
            8.7 Proteção do Local de Instalação: É responsabilidade do CONTRATANTE proteger com material adequado,
            pisos, paredes e demais superfícies contra danos durante a instalação, especialmente em casos de pisos
            sensíveis, como madeira, laminado, porcelanato ou revestimentos especiais.
          </p>

          <p>
            8.8 Plantas Hidráulicas e Elétricas: O CONTRATANTE deverá disponibilizar plantas hidráulicas e elétricas ou
            indicar responsável técnico no momento da medição e da instalação, evitando perfurações indevidas. Na
            ausência dessas informações, a CONTRATADA não se responsabiliza por eventuais danos ao imóvel ou a móveis
            existentes.
          </p>

          <p>
            8.8.1 A CONTRATADA não realiza nem se responsabiliza por instalações elétricas ou hidráulicas. Eventuais
            vazamentos ou problemas decorrentes de tais serviços serão de responsabilidade exclusiva do CONTRATANTE.
          </p>

          <p>
            8.9 Contratação de Funcionários para Serviços Extras: É expressamente vedado contratar funcionários da
            CONTRATADA para a execução de serviços não previstos neste contrato. Caso o CONTRATANTE deseje instalação em
            finais de semana, tal condição deverá ser acordada no momento da compra e registrada no pedido.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLAUSULA NONA – NOTIFICAÇÕES</h3>
          <p>
            9.1 Todas as comunicações e notificações entre as partes deverão ser realizadas por escrito, via e-mail
            cadastrado no contrato ou correspondência com aviso de recebimento (AR), não se admitindo comunicações
            verbais como meio de prova.
          </p>

          <h3 className="font-bold text-base mt-6 mb-3">CLÁUSULA DÉCIMA – ELEIÇÃO DE FORO</h3>
          <p>
            10.1 Fica eleito o foro da Comarca da Capital do Estado de São Paulo, com exclusão de qualquer outro, por
            mais privilegiado que seja, para dirimir quaisquer dúvidas ou litígios oriundos do presente contrato.
          </p>

          <div className="mt-12">
            <p className="mb-8">Local e data: {new Date().toLocaleDateString("pt-BR")}</p>

            <div className="grid grid-cols-2 gap-8 mt-16">
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-16">
                  <p className="font-semibold">CONTRATADA:</p>
                  <p className="text-sm">RINNOVARE AMBIENTES PLANEJADOS LTDA ME</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-gray-400 pt-2 mt-16">
                  <p className="font-semibold">CONTRATANTE:</p>
                  <p className="text-sm">
                    {formData.contractNumber} - {formData.clientName.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-16">
              <p className="font-semibold mb-8">Testemunhas:</p>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <div className="border-t border-gray-400 pt-2 mt-16">
                    <p>Nome:</p>
                    <p>RG:</p>
                    <p>CPF:</p>
                  </div>
                </div>
                <div>
                  <div className="border-t border-gray-400 pt-2 mt-16">
                    <p>Nome:</p>
                    <p>RG:</p>
                    <p>CPF:</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-8 text-xs">Página 10 / 10</div>
        </div>
      </div>
    </div>
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    setIsLoading(true)

    try {
      const contractValue = Number.parseFloat(totalValue.replace(/[^\d,]/g, "").replace(",", ".")) || 0

      const contract: Contract = {
        id: Date.now().toString(),
        number: formData.contractNumber,
        clientName: formData.clientName,
        clientCpfCnpj: formData.clientCpfCnpj,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        clientPhone2: formData.clientPhone2,
        clientCep: formData.clientCep,
        clientAddress: formData.clientAddress,
        clientCity: formData.clientCity,
        contractDate: formData.contractDate,
        contractType: formData.contractType as any,
        contractValue,
        contractInstallments: 1, // Simplified since payment is handled separately
        contractStatus: "medicao" as any,
        contractOrigin: formData.contractOrigin as any,
        contractCaptador: formData.contractCaptador,
        contractDescription: formData.contractDescription,
        contractNotes: formData.contractNotes,
        hasBrindes: formData.hasBrindes,
        brindesDescription: formData.brindesDescription,
        items: [], // Empty items array since we removed items section
        paymentMethods, // Added payment methods to contract
        createdBy: currentUser?.name || "Unknown",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      ContractStorage.saveContract(contract)
      alert("Contrato salvo com sucesso!")
      router.push("/")
    } catch (error) {
      console.error("Error saving contract:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // CEP lookup function
  const handleCepLookup = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, "")
    if (cleanCep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)
        const data = await response.json()

        if (!data.erro) {
          setFormData((prev) => ({
            ...prev,
            clientAddress: data.logradouro || "",
            clientCity: `${data.localidade || ""} - ${data.uf || ""}`,
          }))
        }
      } catch (error) {
        console.log("[v0] Erro ao consultar CEP:", error)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <Header />

      <div className="container mx-auto px-6 py-8 max-w-5xl">
        <div className="mb-12 animate-in">
          <h1 className="text-3xl font-bold text-left text-foreground mb-6">NOVO CONTRATO</h1>
        </div>

        <Navigation />

        <Tabs defaultValue="contrato" className="space-y-8">
          <div className="flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted/50 backdrop-blur-sm border border-border/50 rounded-2xl p-2">
              <TabsTrigger
                value="contrato"
                className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md"
              >
                <FileText className="h-4 w-4" />
                Contrato
              </TabsTrigger>
              <TabsTrigger
                value="pagamento"
                className="flex items-center gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-md"
              >
                <CreditCard className="h-4 w-4" />
                Pagamento
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="contrato" className="space-y-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="modern-card animate-in delay-1">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                    <UserCheck className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">Dados do Cliente</h2>
                    <p className="text-sm text-muted-foreground">Informações básicas do contratante</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="clientName" className="text-sm font-medium text-foreground">
                      Nome do Cliente *
                    </Label>
                    <Input
                      id="clientName"
                      value={formData.clientName}
                      onChange={(e) => handleInputChange("clientName", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientCpfCnpj" className="text-sm font-medium text-foreground">
                      CPF/CNPJ *
                    </Label>
                    <Input
                      id="clientCpfCnpj"
                      value={formData.clientCpfCnpj}
                      onChange={(e) => handleInputChange("clientCpfCnpj", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail" className="text-sm font-medium text-foreground">
                      E-mail
                    </Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => handleInputChange("clientEmail", e.target.value)}
                      className="modern-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientCep" className="text-sm font-medium text-foreground">
                      CEP *
                    </Label>
                    <Input
                      id="clientCep"
                      value={formData.clientCep}
                      onChange={(e) => handleInputChange("clientCep", e.target.value)}
                      placeholder="00000-000"
                      maxLength={9}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone" className="text-sm font-medium text-foreground">
                      Telefone 1 *
                    </Label>
                    <Input
                      id="clientPhone"
                      value={formData.clientPhone}
                      onChange={(e) => handleInputChange("clientPhone", e.target.value)}
                      placeholder="(00) 00000-0000"
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone2" className="text-sm font-medium text-foreground">
                      Telefone 2
                    </Label>
                    <Input
                      id="clientPhone2"
                      value={formData.clientPhone2}
                      onChange={(e) => handleInputChange("clientPhone2", e.target.value)}
                      placeholder="(00) 00000-0000"
                      className="modern-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientAddress" className="text-sm font-medium text-foreground">
                      Endereço *
                    </Label>
                    <Input
                      id="clientAddress"
                      value={formData.clientAddress}
                      onChange={(e) => handleInputChange("clientAddress", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientNumber" className="text-sm font-medium text-foreground">
                      Número *
                    </Label>
                    <Input
                      id="clientNumber"
                      value={formData.clientNumber}
                      onChange={(e) => handleInputChange("clientNumber", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientCity" className="text-sm font-medium text-foreground">
                      Cidade *
                    </Label>
                    <Input
                      id="clientCity"
                      value={formData.clientCity}
                      onChange={(e) => handleInputChange("clientCity", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modern-card animate-in delay-2">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                    <FileSignature className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">Dados do Contrato</h2>
                    <p className="text-sm text-muted-foreground">Informações específicas do contrato</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="contractNumber" className="text-sm font-medium text-foreground">
                      Número do Contrato *
                    </Label>
                    <Input
                      id="contractNumber"
                      value={formData.contractNumber}
                      onChange={(e) => handleInputChange("contractNumber", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contractDate" className="text-sm font-medium text-foreground">
                      Data do Contrato *
                    </Label>
                    <Input
                      id="contractDate"
                      type="date"
                      value={formData.contractDate}
                      onChange={(e) => handleInputChange("contractDate", e.target.value)}
                      className="modern-input"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contractType" className="text-sm font-medium text-foreground">
                      Tipo de Contrato *
                    </Label>
                    <Select
                      value={formData.contractType}
                      onValueChange={(value) => handleInputChange("contractType", value)}
                    >
                      <SelectTrigger className="modern-select">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent className="modern-select-content">
                        <SelectItem value="imediata">IMEDIATA</SelectItem>
                        <SelectItem value="futura">FUTURA</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contractOrigin" className="text-sm font-medium text-foreground">
                      Origem *
                    </Label>
                    <Select
                      value={formData.contractOrigin}
                      onValueChange={(value) => handleInputChange("contractOrigin", value)}
                    >
                      <SelectTrigger className="modern-select">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent className="modern-select-content">
                        <SelectItem value="porta">PORTA</SelectItem>
                        <SelectItem value="captacao">CAPTAÇÃO</SelectItem>
                        <SelectItem value="indicacao">INDICAÇÃO</SelectItem>
                        <SelectItem value="ja-cliente">JÁ É CLIENTE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.contractOrigin === "captacao" && (
                    <div className="space-y-2">
                      <Label htmlFor="contractCaptador" className="text-sm font-medium text-foreground">
                        Captador(a) *
                      </Label>
                      <Select
                        value={formData.contractCaptador}
                        onValueChange={(value) => handleInputChange("contractCaptador", value)}
                      >
                        <SelectTrigger className="modern-select">
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent className="modern-select-content">
                          <SelectItem value="maria-eduarda">MARIA EDUARDA</SelectItem>
                          <SelectItem value="camila">CAMILA</SelectItem>
                          <SelectItem value="samantha">SAMANTHA</SelectItem>
                          <SelectItem value="victor">VICTOR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="contractDescription" className="text-sm font-medium text-foreground">
                      Descrição do Contrato *
                    </Label>
                    <Textarea
                      id="contractDescription"
                      value={formData.contractDescription}
                      onChange={(e) => handleInputChange("contractDescription", e.target.value)}
                      rows={6}
                      placeholder="Descreva detalhadamente o contrato, serviços, produtos e especificações..."
                      className="modern-input resize-none"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="modern-card animate-in delay-3">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                    <StickyNote className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">Brindes</h2>
                    <p className="text-sm text-muted-foreground">Itens complementares oferecidos</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="brindes-nao"
                        name="brindes"
                        checked={!formData.hasBrindes}
                        onChange={() => handleInputChange("hasBrindes", "false")}
                        className="h-4 w-4 modern-radio"
                      />
                      <Label htmlFor="brindes-nao" className="text-sm font-medium text-foreground">
                        Não
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="brindes-sim"
                        name="brindes"
                        checked={formData.hasBrindes}
                        onChange={() => handleInputChange("hasBrindes", "true")}
                        className="h-4 w-4 modern-radio"
                      />
                      <Label htmlFor="brindes-sim" className="text-sm font-medium text-foreground">
                        Sim
                      </Label>
                    </div>
                  </div>

                  {formData.hasBrindes && (
                    <div className="space-y-2">
                      <Label htmlFor="brindesDescription" className="text-sm font-medium text-foreground">
                        Descrição dos Brindes
                      </Label>
                      <Textarea
                        id="brindesDescription"
                        value={formData.brindesDescription}
                        onChange={(e) => handleInputChange("brindesDescription", e.target.value)}
                        rows={3}
                        placeholder="Descreva os brindes oferecidos..."
                        className="modern-input resize-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="modern-card animate-in delay-4">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                    <StickyNote className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">Observações</h2>
                    <p className="text-sm text-muted-foreground">Informações adicionais relevantes</p>
                  </div>
                </div>
                <Textarea
                  id="contractNotes"
                  value={formData.contractNotes}
                  onChange={(e) => handleInputChange("contractNotes", e.target.value)}
                  rows={4}
                  placeholder="Adicione observações relevantes sobre o contrato..."
                  className="modern-input resize-none"
                />
              </div>
            </form>
          </TabsContent>

          <TabsContent value="pagamento" className="space-y-8">
            <div className="modern-card animate-in delay-1">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                  <CreditCard className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Valor Total do Contrato</h2>
                  <p className="text-sm text-muted-foreground">Defina o valor total do contrato</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalValue" className="text-sm font-medium text-foreground">
                  Valor Total *
                </Label>
                <Input
                  id="totalValue"
                  value={totalValue}
                  onChange={(e) => setTotalValue(e.target.value)}
                  placeholder="R$ 0,00"
                  className="modern-input"
                  required
                />
              </div>
            </div>

            <div className="modern-card animate-in delay-2">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center mr-4">
                  <CreditCard className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Formas de Pagamento</h2>
                  <p className="text-sm text-muted-foreground">Adicione as formas de pagamento do contrato</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 p-4 border border-dashed border-border rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentValue" className="text-sm font-medium text-foreground">
                        Valor *
                      </Label>
                      <Input
                        id="paymentValue"
                        value={newPaymentValue}
                        onChange={(e) => setNewPaymentValue(e.target.value)}
                        placeholder="R$ 0,00"
                        className="modern-input"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentType" className="text-sm font-medium text-foreground">
                        Pagamento *
                      </Label>
                      <Select value={newPaymentType} onValueChange={setNewPaymentType}>
                        <SelectTrigger className="modern-select">
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent className="modern-select-content">
                          <SelectItem value="dinheiro">Dinheiro</SelectItem>
                          <SelectItem value="pix">PIX</SelectItem>
                          <SelectItem value="cartao-debito">Cartão de Débito</SelectItem>
                          <SelectItem value="cartao-credito">Cartão de Crédito</SelectItem>
                          <SelectItem value="boleto">Boleto</SelectItem>
                          <SelectItem value="transferencia">Transferência</SelectItem>
                          <SelectItem value="cheque">Cheque</SelectItem>
                          <SelectItem value="financiamento">Financiamento</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentDate" className="text-sm font-medium text-foreground">
                        Data *
                      </Label>
                      <Input
                        id="paymentDate"
                        type="date"
                        value={newPaymentDate}
                        onChange={(e) => setNewPaymentDate(e.target.value)}
                        className="modern-input"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentNotes" className="text-sm font-medium text-foreground">
                        Observações
                      </Label>
                      <Input
                        id="paymentNotes"
                        value={newPaymentNotes}
                        onChange={(e) => setNewPaymentNotes(e.target.value)}
                        placeholder="Detalhes adicionais..."
                        className="modern-input"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" onClick={addPaymentMethod} className="w-full md:w-auto">
                      <Plus className="mr-2 h-4 w-4" />
                      Adicionar Forma de Pagamento
                    </Button>
                  </div>
                </div>

                {/* Payment Methods List */}
                {paymentMethods.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Formas de Pagamento Adicionadas:</h4>
                    {paymentMethods.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 flex-1">
                          <div>
                            <span className="text-sm text-muted-foreground">Valor:</span>
                            <div className="font-medium">{payment.value}</div>
                          </div>
                          <div>
                            <span className="text-sm text-muted-foreground">Pagamento:</span>
                            <div className="font-medium capitalize">{payment.type.replace("-", " ")}</div>
                          </div>
                          <div>
                            <span className="text-sm text-muted-foreground">Data:</span>
                            <div className="font-medium">{new Date(payment.date).toLocaleDateString("pt-BR")}</div>
                          </div>
                          <div>
                            <span className="text-sm text-muted-foreground">Observações:</span>
                            <div className="font-medium">{payment.notes || "-"}</div>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removePaymentMethod(payment.id)}
                          className="text-destructive hover:text-destructive ml-4"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 border-t border-border">
                      <span className="font-medium">Total das Formas de Pagamento:</span>
                      <span className="font-bold text-lg">{formatCurrency(calculatePaymentTotal())}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-border">
              <Button type="button" variant="outline" onClick={() => router.push("/")}>
                <X className="mr-2 h-4 w-4" />
                Cancelar
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button type="button" variant="secondary">
                    <Eye className="mr-2 h-4 w-4" />
                    Visualizar Contrato
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center justify-between">
                      <span>Prévia do Contrato</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={downloadPDF}
                        className="ml-4 bg-transparent"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Baixar PDF
                      </Button>
                    </DialogTitle>
                  </DialogHeader>
                  <ContractPreview />
                </DialogContent>
              </Dialog>
              <Button type="button" onClick={handleSubmit}>
                <Save className="mr-2 h-4 w-4" />
                Salvar Contrato
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
