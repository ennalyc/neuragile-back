import { Router } from "express"
import { prisma } from "../prisma"
import { requireAuth } from "../middleware/auth"

const router = Router()

router.get("/", requireAuth, async (req, res) => {
  try {
    const collections = await prisma.collection.findMany({
      where: { userId: Number(req.userId) },
      include: { items: true },
    })

    res.json(collections)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})


router.post("/create", requireAuth, async (req, res) => {
  try {
    const { name } = req.body

    if (!name) {
      return res.status(400).json({ message: "Collection name required" })
    }

    const collection = await prisma.collection.create({
      data: {
        name,
        userId: Number(req.userId),
      },
    })

    res.status(201).json(collection)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

router.post("/:id/items", requireAuth, async (req, res) => {
  try {
    const collectionId = Number(req.params.id)
    const { cardId } = req.body

    if (!cardId) {
      return res.status(400).json({ message: "cardId is required" })
    }

    const collection = await prisma.collection.findFirst({
      where: {
        id: collectionId,
        userId: Number(req.userId),
      },
    })
    const existingItem = await prisma.collectionItem.findUnique({
    where: {
      collectionId_cardId: {
        collectionId,
        cardId: cardId,
      },
    },
  })

  if (existingItem) {
    return res.status(400).json({ message: 'This item is already in this collection.' })
  }
    if (!collection) {
      return res.status(403).json({ message: "Forbidden: Not your collection" })
    }

    const item = await prisma.collectionItem.create({
      data: {
        collectionId,
        cardId,
      },
    })

    res.status(201).json(item)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

router.get("/items", requireAuth, async (req, res) => {
  try {
    const userCollections = await prisma.collection.findMany({
      where: { userId: Number(req.userId) },
      select: { id: true }
    })

    const collectionIds = userCollections.map(c => c.id)

    const items = await prisma.collectionItem.findMany({
      where: {
        collectionId: { in: collectionIds }}, 
      include: {
        collection: true 
      }
    })

    res.json(items)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const collectionId = Number(req.params.id)
    const collection = await prisma.collection.findFirst({
      where: {
        id: collectionId,
        userId: Number(req.userId),
      },
      include: { items: true }, 
    })

    if (!collection) {
      return res.status(403).json({ message: "Forbidden: Not your collection" })
    }

    res.json(collection)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})


export default router