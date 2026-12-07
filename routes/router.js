import express, { Router } from 'express'
import fileUpload from 'express-fileupload'

import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import VerifyImageMiddleware from '../app/Http/Middlewares/VerifyImageMiddleware.js'

import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'
import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import CreateUserController from '../app/Http/Controllers/Users/CreateUserController.js'
import ListUserController from '../app/Http/Controllers/Users/ListUserController.js'
import GetMeController from '../app/Http/Controllers/Me/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/Me/UpdateMeController.js'
import UploadMyPictureController from '../app/Http/Controllers/Me/UploadMyPictureController.js'
import GetMyPictureController from '../app/Http/Controllers/Me/GetMyPictureController.js'
import ListMyAppointmentsController from '../app/Http/Controllers/Me/ListMyAppointmentsController.js'
import CreateMyAppointmentController from '../app/Http/Controllers/Me/CreateMyAppointmentController.js'
import UpdateMyAppointmentController from '../app/Http/Controllers/Me/UpdateMyAppointmentController.js'
import DeleteMyAppointmentController from '../app/Http/Controllers/Me/DeleteMyAppointmentController.js'
import ListMyBarbershopsController from '../app/Http/Controllers/Me/ListMyBarbershopsController.js'
import AttachMyBarbershopsController from '../app/Http/Controllers/Me/AttachMyBarbershopsController.js'
import DetachMyBarbershopController from '../app/Http/Controllers/Me/DetachMyBarbershopController.js'
import ListBarbershopController from '../app/Http/Controllers/Barbershops/ListBarbershopController.js'
import GetBarbershopController from '../app/Http/Controllers/Barbershops/GetBarbershopController.js'
import CreateBarbershopController from '../app/Http/Controllers/Barbershops/CreateBarbershopController.js'
import UpdateBarbershopController from '../app/Http/Controllers/Barbershops/UpdateBarbershopController.js'
import DeleteBarbershopController from '../app/Http/Controllers/Barbershops/DeleteBarbershopController.js'
import ListBarbershopMessagesController from '../app/Http/Controllers/Barbershops/ListBarbershopMessagesController.js'
import SearchBarbershopController from '../app/Http/Controllers/Search/SearchBarbershopController.js'

/**
 * Rotas da API, SEM prefixo: o navegador chama /api/..., e o Nginx tira o /api e repassa ao Node.
 * Público: só POST /login e POST /users. Todo o resto passa pelo AuthMiddleware (cookie auth_token).
 */
const router = Router()

router.use(MetricsMiddleware)

/** Prometheus (data-network). O Nginx bloqueia /api/metrics para quem vem de fora. */
router.get('/metrics', MetricsController)

router.use(ParseCookiesMiddleware)
router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }))

/** Públicas */
router.post('/login', LoginController)
router.post('/users', CreateUserController)

/** Daqui para baixo, só com o cookie auth_token válido */
router.use(AuthMiddleware)

router.get('/users', ListUserController)

/** API Contextual: o usuário vem do token, nunca da URL nem do corpo */
router.get('/me', GetMeController)
router.put('/me', UpdateMeController)
router.post('/me/picture', VerifyImageMiddleware, UploadMyPictureController)
router.get('/me/picture', GetMyPictureController)
router.get('/me/appointments', ListMyAppointmentsController)
router.post('/me/appointments', CreateMyAppointmentController)
router.put('/me/appointments/:id', UpdateMyAppointmentController)
router.delete('/me/appointments/:id', DeleteMyAppointmentController)
router.get('/me/barbershops', ListMyBarbershopsController)
router.post('/me/barbershops', AttachMyBarbershopsController)
router.delete('/me/barbershops/:id', DetachMyBarbershopController)

/** Terceira entidade: CRUD completo */
router.get('/barbershops', ListBarbershopController)
router.post('/barbershops', CreateBarbershopController)
router.get('/barbershops/:id', GetBarbershopController)
router.put('/barbershops/:id', UpdateBarbershopController)
router.delete('/barbershops/:id', DeleteBarbershopController)
router.get('/barbershops/:id/messages', ListBarbershopMessagesController)

/** Busca no Elasticsearch */
router.get('/search/barbershops', SearchBarbershopController)

router.use(NotFoundController)

export default router
