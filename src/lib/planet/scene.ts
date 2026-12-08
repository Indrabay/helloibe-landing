import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { FRONT_LAT, PLANET_RADIUS, stops, type StopId } from './data'

const DEG = Math.PI / 180

const LANDMARKS: Record<string, StopId> = {
	Landmark_Cabin: 'studio',
	Landmark_Homa: 'homa',
	Landmark_Sedia: 'sedia',
	Landmark_Undangan: 'undangan',
	Landmark_Blog: 'blog',
	Landmark_Upcoming: 'plot'
}

export type GlobeHooks = {
	onHover: (id: string | null) => void
	onLabel: (x: number, y: number) => void
	onActive: (id: StopId) => void
	onReady: () => void
	onFail: () => void
	reducedMotion: boolean
}

export type GlobeApi = {
	focus: (id: StopId) => void
	beginDrag: () => void
	drag: (dx: number, dy: number) => void
	endDrag: (vx: number, vy: number) => void
	hover: (ndc: { x: number; y: number } | null) => void
	pick: (ndc: { x: number; y: number }) => string | null
	resize: () => void
	dispose: () => void
}

type Mode = 'drag' | 'coast' | 'spring'

function latLonVector(lat: number, lon: number, radius: number) {
	const latR = lat * DEG
	const lonR = lon * DEG
	const c = Math.cos(latR)
	return new THREE.Vector3(radius * c * Math.sin(lonR), radius * Math.sin(latR), radius * c * Math.cos(lonR))
}

function closestAngle(current: number, desired: number) {
	const tau = Math.PI * 2
	let delta = desired - current
	delta = ((((delta + Math.PI) % tau) + tau) % tau) - Math.PI
	return current + delta
}

function stepSpring(value: number, velocity: number, target: number, dt: number, snap: boolean) {
	if (snap) return [target, 0] as const
	const omega = 9
	const zeta = 0.94
	const accel = omega * omega * (target - value) - 2 * zeta * omega * velocity
	const nextVelocity = velocity + accel * dt
	return [value + nextVelocity * dt, nextVelocity] as const
}

export function mountGlobe(canvas: HTMLCanvasElement, hooks: GlobeHooks): GlobeApi {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		powerPreference: 'high-performance'
	})
	renderer.setClearColor(0x000000, 0)
	renderer.outputColorSpace = THREE.SRGBColorSpace
	renderer.toneMapping = THREE.NoToneMapping
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

	const scene = new THREE.Scene()
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
	camera.position.set(0, 0.48, 13.15)
	camera.lookAt(0, 0, 0)

	scene.add(new THREE.AmbientLight(0xfff6ea, 1.5))
	const sun = new THREE.DirectionalLight(0xfff1cc, 1.3)
	sun.position.set(2.6, 6.6, 7.8)
	scene.add(sun)
	scene.add(sun.target)

	const planetGroup = new THREE.Group()
	scene.add(planetGroup)

	const raycaster = new THREE.Raycaster()
	const pointer = new THREE.Vector2()
	const tmp = new THREE.Vector3()
	const toCam = new THREE.Vector3()
	const qYaw = new THREE.Quaternion()
	const qPitch = new THREE.Quaternion()
	const yAxis = new THREE.Vector3(0, 1, 0)
	const xAxis = new THREE.Vector3(1, 0, 0)

	const hitMeshes: THREE.Object3D[] = []
	const groups = new Map<StopId, THREE.Object3D>()
	let skySpin: THREE.Object3D | null = null
	let modelRoot: THREE.Object3D | null = null

	let yaw = 0
	let pitch = 0
	let yawV = 0
	let pitchV = 0
	let yawTarget = 0
	let pitchTarget = 0
	let mode: Mode = 'spring'
	let hovered: StopId | null = null
	let frame = 0
	let running = true
	const started = performance.now()

	function applyRotation() {
		const limit = 1.05
		pitch = Math.max(-limit, Math.min(limit, pitch))
		qYaw.setFromAxisAngle(yAxis, yaw)
		qPitch.setFromAxisAngle(xAxis, pitch)
		planetGroup.quaternion.copy(qPitch).multiply(qYaw)
		planetGroup.updateMatrixWorld(true)
	}

	function nearestId(): StopId {
		const front = latLonVector(FRONT_LAT, 0, 1).applyQuaternion(planetGroup.quaternion.clone().invert())
		let best: StopId = 'studio'
		let score = -Infinity
		for (const stop of stops) {
			const dot = latLonVector(stop.lat, stop.lon, 1).dot(front)
			if (dot > score) {
				score = dot
				best = stop.id
			}
		}
		return best
	}

	function aim(id: StopId) {
		const stop = stops.find((item) => item.id === id)
		if (!stop) return
		mode = 'spring'
		yawTarget = closestAngle(yaw, -stop.lon * DEG)
		pitchTarget = (stop.lat - FRONT_LAT) * DEG
		if (hooks.reducedMotion) {
			yaw = yawTarget
			pitch = pitchTarget
			yawV = 0
			pitchV = 0
			applyRotation()
		}
		hooks.onActive(id)
	}

	function facingAmount(object: THREE.Object3D) {
		object.getWorldPosition(tmp)
		return tmp.clone().normalize().dot(toCam.copy(camera.position).sub(tmp).normalize())
	}

	function raycast(ndc: { x: number; y: number }) {
		pointer.set(ndc.x, ndc.y)
		raycaster.setFromCamera(pointer, camera)
		const hits = raycaster.intersectObjects(hitMeshes, false)
		for (const hit of hits) {
			const id = hit.object.userData.stopId as StopId | undefined
			const group = id ? groups.get(id) : undefined
			if (group && facingAmount(group) > 0.2) return id ?? null
		}
		return null
	}

	function labelPosition(group: THREE.Object3D) {
		group.getWorldPosition(tmp)
		const dist = camera.position.distanceTo(tmp)
		const pxPerUnit = canvas.clientHeight / 2 / (Math.tan((camera.fov * DEG) / 2) * dist)
		const lift = 0.62 * pxPerUnit + 14
		tmp.project(camera)
		return {
			x: Math.min(canvas.clientWidth - 88, Math.max(88, (tmp.x * 0.5 + 0.5) * canvas.clientWidth)),
			y: Math.min(canvas.clientHeight - 28, Math.max(40, (-tmp.y * 0.5 + 0.5) * canvas.clientHeight - lift))
		}
	}

	function sens() {
		return 1 / Math.max(180, canvas.clientHeight * 0.3)
	}

	let last = performance.now()
	function tick(now: number) {
		if (!running) return
		frame = requestAnimationFrame(tick)
		const dt = Math.min(0.05, (now - last) / 1000)
		last = now
		const snap = hooks.reducedMotion

		if (mode === 'coast') {
			yaw += yawV * dt
			pitch += pitchV * dt
			const damp = Math.exp(-3.2 * dt)
			yawV *= damp
			pitchV *= damp
			applyRotation()
			if (snap || Math.hypot(yawV, pitchV) < 0.35) aim(nearestId())
		} else if (mode === 'spring') {
			;[yaw, yawV] = stepSpring(yaw, yawV, yawTarget, dt, snap)
			;[pitch, pitchV] = stepSpring(pitch, pitchV, pitchTarget, dt, snap)
		}

		applyRotation()

		const elapsed = (now - started) / 1000
		if (skySpin) {
			if (!snap) skySpin.rotation.y = elapsed * 0.16
			skySpin.position.y = snap ? 0 : Math.sin(elapsed * 0.85) * 0.06
		}

		for (const [id, group] of groups) {
			const goal = id === hovered ? 1.08 : 1
			const shown = (group.userData.shown as number) ?? 1
			const next = shown + (goal - shown) * (1 - Math.exp(-12 * dt))
			group.userData.shown = next
			group.scale.setScalar(next)
		}

		if (mode !== 'spring') hooks.onActive(nearestId())

		if (hovered) {
			const group = groups.get(hovered)
			if (group && facingAmount(group) > 0.2) {
				const point = labelPosition(group)
				hooks.onLabel(point.x, point.y)
			}
		}

		renderer.render(scene, camera)
	}

	function fitAndOrient(model: THREE.Object3D, sky: THREE.Object3D | null) {
		const core = model.getObjectByName('Planet_Core') as THREE.Mesh | undefined
		let factor = 1
		const center = new THREE.Vector3()
		if (core?.isMesh) {
			core.geometry.computeBoundingSphere()
			const bound = core.geometry.boundingSphere
			if (bound && bound.radius > 0) {
				factor = PLANET_RADIUS / bound.radius
				center.copy(bound.center)
			}
		}

		const content = new THREE.Group()
		const orient = new THREE.Group()
		// Authored Z-up. +90° about X lays the lat/lon stops onto the Y-up camera.
		orient.rotation.x = Math.PI / 2
		const fitted = new THREE.Group()
		fitted.scale.setScalar(factor)
		fitted.position.copy(center).multiplyScalar(-factor)
		fitted.add(model)
		orient.add(fitted)
		content.add(orient)

		const spin = new THREE.Group()
		content.add(spin)
		if (sky) {
			const skyOrient = new THREE.Group()
			skyOrient.rotation.x = Math.PI / 2
			const skyFit = new THREE.Group()
			skyFit.scale.copy(fitted.scale)
			skyFit.position.copy(fitted.position)
			skyFit.add(sky)
			skyOrient.add(skyFit)
			spin.add(skyOrient)
		}

		planetGroup.add(content)
		skySpin = spin
		modelRoot = model
	}

	function collectLandmarks(model: THREE.Object3D) {
		for (const [name, id] of Object.entries(LANDMARKS)) {
			const group = model.getObjectByName(name)
			if (!group) continue
			group.userData.shown = 1
			groups.set(id, group)
			group.traverse((obj) => {
				const mesh = obj as THREE.Mesh
				if (!mesh.isMesh) return
				mesh.userData.stopId = id
				hitMeshes.push(mesh)
			})
		}
	}

	new GLTFLoader().loadAsync('/models/helloibe-planet.glb').then(
		(gltf) => {
			if (!running) return
			const model = gltf.scene
			const sky = model.getObjectByName('Sky_Orbit_Group') ?? null
			sky?.removeFromParent()
			collectLandmarks(model)
			fitAndOrient(model, sky)
			if (groups.size === 0) {
				hooks.onFail()
				return
			}
			hooks.onReady()
			applyRotation()
			last = performance.now()
			frame = requestAnimationFrame(tick)
		},
		(error) => {
			console.error(error)
			hooks.onFail()
		}
	)

	const resize = () => {
		const width = canvas.clientWidth
		const height = canvas.clientHeight
		if (!width || !height) return
		camera.aspect = width / height
		camera.updateProjectionMatrix()
		renderer.setSize(width, height, false)
	}
	resize()
	const observer = new ResizeObserver(resize)
	observer.observe(canvas)

	return {
		focus: aim,
		beginDrag() {
			mode = 'drag'
			yawV = 0
			pitchV = 0
			if (hovered) {
				hovered = null
				hooks.onHover(null)
			}
		},
		drag(dx, dy) {
			const scale = sens()
			yaw += dx * scale
			pitch += dy * scale
			applyRotation()
		},
		endDrag(vx, vy) {
			const scale = sens()
			yawV = vx * scale
			pitchV = vy * scale
			mode = 'coast'
		},
		hover(ndc) {
			if (mode === 'drag' || !ndc) {
				if (hovered) {
					hovered = null
					hooks.onHover(null)
				}
				return
			}
			const id = raycast(ndc)
			if (id !== hovered) {
				hovered = id
				hooks.onHover(id)
			}
		},
		pick(ndc) {
			return raycast(ndc)
		},
		resize,
		dispose() {
			running = false
			cancelAnimationFrame(frame)
			observer.disconnect()
			const roots = [modelRoot, skySpin].filter((node): node is THREE.Object3D => node !== null)
			for (const root of roots) {
				root.traverse((obj) => {
					const mesh = obj as THREE.Mesh
					if (!mesh.isMesh) return
					mesh.geometry?.dispose()
					const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
					for (const material of materials) material?.dispose()
				})
			}
			renderer.dispose()
		}
	}
}
