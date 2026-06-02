import { Request, Response } from "express";
import * as TarefaModel from "../models/tarefaModel";
import {
  ApiResponse,
  Tarefa,
  FiltroQuery,
  TarefaParams
} from "../interfaces";

// =====================
// LISTAR
// =====================
export async function listar(
  req: Request<{}, {}, {}, FiltroQuery>,
  res: Response
) {
  try {
    let tarefas = await TarefaModel.listarTodas();

    if (req.query.concluida === "true") {
      tarefas = tarefas.filter(t => t.concluida);
    }

    if (req.query.concluida === "false") {
      tarefas = tarefas.filter(t => !t.concluida);
    }

    if (req.query.prioridade) {
      tarefas = tarefas.filter(
        t => t.prioridade === req.query.prioridade
      );
    }

    return res.json({
      sucesso: true,
      dados: tarefas
    } as ApiResponse<Tarefa[]>);

  } catch {
    return res.status(500).json({
      sucesso: false,
      erro: "Erro interno"
    });
  }
}

// =====================
// BUSCAR POR ID
// =====================
export async function buscarPorId(
  req: Request<TarefaParams>,
  res: Response
) {
  try {
    const id = Number(req.params.id);

    const tarefa = await TarefaModel.buscarPorId(id);

    if (!tarefa) {
      return res.status(404).json({
        sucesso: false,
        erro: "Tarefa não encontrada"
      });
    }

    return res.json({
      sucesso: true,
      dados: tarefa
    });

  } catch {
    return res.status(500).json({
      sucesso: false,
      erro: "Erro interno"
    });
  }
}

// =====================
// CRIAR
// =====================
export async function criar(req: Request, res: Response) {
  try {
    const { titulo, descricao, prioridade } = req.body;

    const erros: string[] = [];

    if (!titulo || typeof titulo !== "string") {
      erros.push("titulo é obrigatório");
    }

    if (!["alta", "media", "baixa"].includes(prioridade)) {
      erros.push("prioridade inválida");
    }

    if (erros.length > 0) {
      return res.status(400).json({
        sucesso: false,
        erros
      });
    }

    const nova = await TarefaModel.criar({
      titulo,
      descricao,
      prioridade
    });

    return res.status(201).json({
      sucesso: true,
      dados: nova
    });

  } catch {
    return res.status(500).json({
      sucesso: false,
      erro: "Erro interno"
    });
  }
}

// =====================
// ATUALIZAR
// =====================
export async function atualizar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        sucesso: false,
        erro: "Dados inválidos"
      });
    }

    const tarefa = await TarefaModel.atualizar(id, req.body);

    if (!tarefa) {
      return res.status(404).json({
        sucesso: false,
        erro: "Tarefa não encontrada"
      });
    }

    return res.json({
      sucesso: true,
      dados: tarefa
    });

  } catch {
    return res.status(500).json({
      sucesso: false,
      erro: "Erro interno"
    });
  }
}

// =====================
// REMOVER (204 NO CONTENT)
// =====================
export async function remover(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    const tarefa = await TarefaModel.remover(id);

    if (!tarefa) {
      return res.status(404).json({
        sucesso: false,
        erro: "Tarefa não encontrada"
      });
    }

    // ✔ CORRETO PELO ENUNCIADO
    return res.sendStatus(204);

  } catch {
    return res.status(500).json({
      sucesso: false,
      erro: "Erro interno"
    });
  }
}

// =====================
// PÁGINAS (EJS)
// =====================

// LISTAR
export async function listarPagina(req: Request, res: Response) {
  const tarefas = await TarefaModel.listarTodas();
  return res.render("tarefas", { tarefas });
}

// DETALHE
export async function detalhePagina(req: Request, res: Response) {
  const id = Number(req.params.id);

  const tarefa = await TarefaModel.buscarPorId(id);

  if (!tarefa) {
    return res.render("erro", {
      mensagem: "Tarefa não encontrada"
    });
  }

  return res.render("detalhe", { tarefa });
}

// CADASTRAR PÁGINA
export function cadastrarPagina(req: Request, res: Response) {
  return res.render("cadastrar");
}

// CADASTRAR FORM
export async function cadastrarForm(req: Request, res: Response) {
  try {
    const { titulo, prioridade } = req.body;

    if (!titulo || !prioridade) {
      return res.redirect("/pagina/cadastrar");
    }

    await TarefaModel.criar(req.body);

    return res.redirect("/pagina/tarefas");

  } catch {
    return res.render("erro", {
      mensagem: "Erro ao cadastrar tarefa"
    });
  }
}

// CONCLUIR
export async function concluirForm(req: Request, res: Response) {
  await TarefaModel.alternarConclusao(Number(req.params.id));
  return res.redirect("/pagina/tarefas");
}

// EXCLUIR
export async function excluirForm(req: Request, res: Response) {
  await TarefaModel.remover(Number(req.params.id));
  return res.redirect("/pagina/tarefas");
}