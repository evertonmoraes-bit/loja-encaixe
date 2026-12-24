def estudio(alvo,dist,el,lente_=100,az=0,k=1.0,altura=None,refl=True,abertura=None):
    """fundo branco a cinza-claro contínuo, luz de caixa difusa dos dois lados. k = tamanho da cena em relação a um telefone"""
    al=Vector(alvo); me=bpy.data.meshes.new('chao'); L=400*k; me.from_pydata([(-L,-L,0),(L,-L,0),(L,L,0),(-L,L,0)],[],[(0,1,2,3)]); ch=obj('chao',me,None); ch.is_shadow_catcher=True; me.materials.append(mat('ch','#ffffff',0,1))
    def area(loc,w,h,p,al=al):
        l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=w*k; l.size_y=h*k; l.energy=p*k*k; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=al+Vector(loc)*k; o.rotation_euler=(al-o.location).to_track_quat('-Z','Y').to_euler()
    area((0,8,42),60,34,15000); area((-44,-24,14),16,44,9500); area((46,-20,16),16,44,5200); area((8,-60,34),50,20,7000)
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); o_=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0],o_.inputs[0])
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0]); rp.color_ramp.elements[0].color=(.5,.51,.53,1); rp.color_ramp.elements[1].color=(1,1,1,1); bg.inputs[1].default_value=.5
    c=bpy.data.cameras.new('cam'); c.lens=lente_; c.sensor_width=36; c.clip_end=5000; cam=bpy.data.objects.new('cam',c); COL.objects.link(cam); S.camera=cam
    e,z=math.radians(el),math.radians(az); cam.location=al+Vector((math.sin(z)*math.cos(e),-math.cos(z)*math.cos(e),math.sin(e)))*dist; cam.rotation_euler=(al-cam.location).to_track_quat('-Z','Y').to_euler()
    r=S.render; r.engine='CYCLES'; r.resolution_x=r.resolution_y=PX; r.film_transparent=True; q=S.cycles; q.samples=AM; q.use_adaptive_sampling=True; q.adaptive_threshold=.015 if AM>60 else .06; q.use_denoising=True; q.denoiser='OPENIMAGEDENOISE'; q.max_bounces=10; q.sample_clamp_indirect=8
    S.view_settings.view_transform='Khronos PBR Neutral'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=OUT; t=time.time(); bpy.ops.render.render(write_still=True); print(ID,'ok',round(time.time()-t),'s')
