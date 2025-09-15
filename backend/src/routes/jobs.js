import { Router } from 'express'
import { prisma } from '../db/prisma.js'

const router = Router()

const VALID_STATUSES = new Set(['APPLIED','INTERVIEWING','REJECTED','OFFER'])

// List jobs for current user, optional ?status=APPLIED
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id
    const { status } = req.query
    const where = { userId: Number(userId) }
    if (status && VALID_STATUSES.has(String(status))) {
      where.status = status
    }
    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    res.json(jobs)
  } catch (err) { next(err) }
})

// Create job
router.post('/', async (req, res, next) => {
  try {
    const userId = Number(req.user.id)
    const { company, title, status = 'APPLIED', appliedAt, notes, location, url, description } = req.body ?? {}

    if (!company || !title) {
      return res.status(400).json({ message: 'company and title are required' })
    }
    if (status && !VALID_STATUSES.has(String(status))) {
      return res.status(400).json({ message: 'invalid status' })
    }

    const job = await prisma.job.create({
      data: {
        company: String(company).trim(),
        title: String(title).trim(),
        status,
        appliedAt: appliedAt ? new Date(appliedAt) : null,
        notes: notes ? String(notes).trim() : null,
        location: location ? String(location).trim() : '',
        url: url ? String(url).trim() : null,
        description: description ? String(description).trim() : null,
        userId,
      },
    })
    res.status(201).json(job)
  } catch (err) { next(err) }
})

// Update job (must belong to user)
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const userId = Number(req.user.id)
    const existing = await prisma.job.findFirst({ where: { id, userId } })
    if (!existing) return res.status(404).json({ message: 'Job not found' })

    const { company, title, status, appliedAt, notes, location, url, description } = req.body ?? {}
    const data = {}
    if (company !== undefined) data.company = String(company).trim()
    if (title !== undefined) data.title = String(title).trim()
    if (status !== undefined) {
      if (!VALID_STATUSES.has(String(status))) {
        return res.status(400).json({ message: 'invalid status' })
      }
      data.status = status
    }
    if (appliedAt !== undefined) data.appliedAt = appliedAt ? new Date(appliedAt) : null
    if (notes !== undefined) data.notes = notes ? String(notes).trim() : null
    if (location !== undefined) data.location = String(location).trim()
    if (url !== undefined) data.url = url ? String(url).trim() : null
    if (description !== undefined) data.description = description ? String(description).trim() : null

    const updated = await prisma.job.update({ where: { id }, data })
    res.json(updated)
  } catch (err) { next(err) }
})

// Delete job (must belong to user)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const userId = Number(req.user.id)
    const deleted = await prisma.job.deleteMany({ where: { id, userId } })
    if (deleted.count === 0) return res.status(404).json({ message: 'Job not found' })
    res.status(204).end()
  } catch (err) { next(err) }
})

export default router

