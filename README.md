# Foco Acadêmico — Organização de Estudos e Produtividade

Aplicação mobile desenvolvida em **React Native com Expo (SDK 58)**, **Expo Router** e **TypeScript**, projetada para estudantes organizarem tarefas acadêmicas, acompanharem prazos de entrega, anexarem fotos de materiais de estudo e monitorarem o progresso geral e por disciplina.

## Funcionalidades Principais
- **Autenticação e Persistência de Sessão**: Tela de login com validação de campos, cadastro de novo estudante, proteção de rotas privadas, persistência local com `expo-secure-store` e `@react-native-async-storage/async-storage`, além de logout funcional.
- **Isolamento por Usuário**: Cada estudante possui sua própria lista de tarefas e métricas individuais; novos cadastros iniciam com a lista limpa.
- **CRUD Completo de Tarefas Acadêmicas**: Criar, listar, buscar, filtrar por status (Todas, Pendentes, Concluídas), editar, concluir com feedback tátil (`expo-haptics`) e excluir atividades acadêmicas (Provas, Trabalhos, Listas de Exercícios e Leituras).
- **Monitoramento de Progresso e Prazos**: Aba dedicada com barra de progresso geral, desempenho por disciplina e indicador de prazos próximos/atrasados.
- **Recurso Nativo do Expo (`expo-image-picker`)**: Captura pela câmera ou escolha na galeria para anexar fotos do quadro, resumos ou enunciados diretamente na tarefa.
- **UI/UX Mobile Responsiva**: Uso de `SafeAreaView`, `KeyboardAvoidingView`, `FlatList` e navegação combinada (`Stack` + `Tabs`).

## Credenciais de Acesso (Teste)
- **E-mail**: `estudante@focoacademico.app`
- **Senha**: `Estudo@2026`
*(Ao criar uma nova conta pela tela de Cadastro, o novo usuário inicia com uma lista vazia).*

## Passo a Passo para Rodar o Projeto
1. Extraia o arquivo `.zip` e acesse a pasta do projeto pelo terminal:
   ```bash
   cd foco-academico
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento do Expo e abra no aplicativo **Expo Go** em um smartphone físico (conectado à mesma rede Wi-Fi):
   ```bash
   npx expo start
   ```

## Capturas de Tela (Smartphone)

<table>
  <tr>
    <td align="center"><strong>Login</strong><br><img src="docs/01-login.jpeg" width="260" alt="Tela de login"></td>
    <td align="center"><strong>Cadastro</strong><br><img src="docs/02-cadastro.jpeg" width="260" alt="Tela de cadastro"></td>
  </tr>
  <tr>
    <td align="center"><strong>Tarefas e prazos</strong><br><img src="docs/03-tarefas.jpeg" width="260" alt="Lista de tarefas"></td>
    <td align="center"><strong>Nova atividade</strong><br><img src="docs/04-nova-tarefa.jpeg" width="260" alt="Cadastro de atividade"></td>
  </tr>
  <tr>
    <td align="center"><strong>Progresso</strong><br><img src="docs/05-progresso.jpeg" width="260" alt="Acompanhamento do progresso"></td>
    <td align="center"><strong>Perfil</strong><br><img src="docs/06-perfil.jpeg" width="260" alt="Perfil do estudante"></td>
  </tr>
</table>
