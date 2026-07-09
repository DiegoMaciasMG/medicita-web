# Guía de Git Flow — MediCita Web

Este proyecto sigue el modelo de branching **Git Flow** (Vincent Driessen, 2010). Ver también el
documento técnico completo `DWI_P1A5_IDGS9C11_MMG` en el que se justifica esta elección.

## Ramas principales
- `main` → código estable en producción. Cada merge a `main` se etiqueta con una versión (`v1.0.0`,
  `v1.1.0`, `v1.1.1`...).
- `develop` → rama de integración continua de nuevas funcionalidades.

## Ramas de soporte
| Tipo | Se crea desde | Se fusiona en | Ejemplo |
|---|---|---|---|
| `feature/*` | `develop` | `develop` | `feature/agenda-citas` |
| `release/*` | `develop` | `main` + `develop` | `release/1.1.0` |
| `hotfix/*` | `main` | `main` + `develop` | `hotfix/fix-auth-token` |

## Flujo típico de una nueva funcionalidad

```bash
git checkout develop
git pull origin develop
git checkout -b feature/nombre-de-la-funcionalidad

# ... desarrollo y commits ...
git add .
git commit -m "feat(modulo): descripción breve del cambio"

git push -u origin feature/nombre-de-la-funcionalidad
# Abrir Pull Request: feature/nombre-de-la-funcionalidad → develop
```

## Convenciones de commits (Conventional Commits)
```
feat:     nueva funcionalidad
fix:      corrección de errores
docs:     cambios en documentación
refactor: cambios internos sin alterar comportamiento
test:     agregar o corregir pruebas
chore:    tareas de mantenimiento (configuración, dependencias)
```

## Preparar un release

```bash
git checkout develop
git checkout -b release/1.2.0
# ajustes finales, bump de versión, bugfixes menores
git checkout main
git merge --no-ff release/1.2.0
git tag -a v1.2.0 -m "Release v1.2.0"
git checkout develop
git merge --no-ff release/1.2.0
git branch -d release/1.2.0
git push origin main develop --tags
```

## Hotfix urgente en producción

```bash
git checkout main
git checkout -b hotfix/descripcion-del-fix
# corrección + commit
git checkout main
git merge --no-ff hotfix/descripcion-del-fix
git tag -a v1.1.1 -m "Hotfix v1.1.1"
git checkout develop
git merge --no-ff hotfix/descripcion-del-fix
git branch -d hotfix/descripcion-del-fix
git push origin main develop --tags
```

## Branch Protection recomendado (GitHub → Settings → Branches)
- **`main`**: requiere Pull Request con al menos 2 revisores, checks de CI en verde, sin force-push.
- **`develop`**: requiere Pull Request con al menos 1 revisor, checks de CI en verde, historial lineal.
